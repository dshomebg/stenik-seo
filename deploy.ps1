# Качване на stenikseo.com.
#
#   .\deploy.ps1             # качва последния комит
#   .\deploy.ps1 -Check      # само проверки, нищо не се качва
#   .\deploy.ps1 -Rollback   # връща предишната версия
#
# Качва се това, което е в git, затова първо се комитва. Сървърната половина
# е в site/deploy/remote.sh. Изходът е на английски, защото кирилицата от
# сървъра се чупи в конзолата на Windows.

param(
    [switch]$Check,
    [switch]$Rollback
)

$RemoteHost = 'pagagal'            # от ~/.ssh/config
$RemoteDir = '/opt/stenikseo'
$PublicUrl = 'https://stenikseo.com/login'

function Step($text) { Write-Host "`n=== $text" -ForegroundColor Cyan }
function Ok($text) { Write-Host "  $text" -ForegroundColor Green }
function Die($text) { Write-Host "  $text" -ForegroundColor Red; exit 1 }

function Test-Live {
    $code = curl.exe -s -o NUL -w '%{http_code}' $PublicUrl
    if ($code -ne '200') { Die "$PublicUrl answers $code instead of 200." }
    Ok "$PublicUrl - 200"
}

Set-Location $PSScriptRoot

Step 'Pre-flight checks'
ssh -o BatchMode=yes -o ConnectTimeout=15 $RemoteHost "test -f $RemoteDir/.env"
if ($LASTEXITCODE -ne 0) { Die 'Cannot reach the server, or the project is missing there.' }
Ok 'Server is ready'

if ($Rollback) {
    Step 'Rolling back'
    ssh $RemoteHost "bash $RemoteDir/deploy/remote.sh rollback"
    if ($LASTEXITCODE -ne 0) { Die 'Rollback failed.' }
    Test-Live
    exit 0
}

$dirty = git status --porcelain
if ($dirty) {
    $dirty | Select-Object -First 10 | ForEach-Object { Write-Host "    $_" }
    Die 'Uncommitted changes. Commit them first.'
}
$Sha = (git rev-parse --short HEAD).Trim()
if ($LASTEXITCODE -ne 0) { Die 'Cannot read the git commit.' }
Ok "Release: $Sha"

if ($Check) { Test-Live; Ok 'All checks passed. Nothing was deployed.'; exit 0 }

Step 'Uploading'
$LocalTar = Join-Path $env:TEMP "stenikseo-$Sha.tar"
$RemoteTar = "/tmp/stenikseo-$Sha.tar"
$RemoteSh = "/tmp/stenikseo-$Sha.sh"
try {
    git -c core.autocrlf=false archive --format=tar -o $LocalTar HEAD:site
    if ($LASTEXITCODE -ne 0) { Die 'Packing failed.' }
    scp -q $LocalTar "${RemoteHost}:$RemoteTar"
    if ($LASTEXITCODE -ne 0) { Die 'Upload failed.' }
    Ok 'Uploaded'
}
finally {
    Remove-Item $LocalTar -ErrorAction SilentlyContinue
}

Step 'Running on the server (build, backup, migrations, start)'
ssh $RemoteHost "tar -xOf $RemoteTar deploy/remote.sh > $RemoteSh && bash $RemoteSh deploy $Sha $RemoteTar"
$failed = $LASTEXITCODE -ne 0
ssh $RemoteHost "rm -f $RemoteTar $RemoteSh"
if ($failed) { Die 'Deploy failed. See the messages above for the running release.' }

Step 'Live check'
Test-Live
Ok "Done - release $Sha"
Write-Host '  Roll back:  .\deploy.ps1 -Rollback' -ForegroundColor DarkGray
