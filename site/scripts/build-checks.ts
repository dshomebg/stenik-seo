/** Прави src/lib/checks.ts от docs/pravila.md: npm run checks (след всяка промяна в правилата). */
import { readFileSync, writeFileSync } from "node:fs";
import { impactOf, sectionOf } from "../src/lib/rules";

const checks: { id: string; title: string; priority: string }[] = [];
for (const line of readFileSync("../docs/pravila.md", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\| ([A-Z]{3}-\d\d) \| (.+?) \| .+ \| (P[123]) \| ([^|]+) \| [^|]+ \|$/);
  if (!m) continue;
  const [, id, title, priority, impact] = m;
  if (!sectionOf(id) || impactOf(id) !== impact) throw new Error(`${id}: rules.ts се разминава с docs/pravila.md`);
  checks.push({ id, title: title.replace(/\*\*|`/g, ""), priority });
}
if (!checks.length) throw new Error("Няма намерени проверки в docs/pravila.md");
writeFileSync(
  "src/lib/checks.ts",
  `// Генериран файл: npm run checks (източник docs/pravila.md). Не се редактира на ръка.\n` +
    `export const CHECKS: { id: string; title: string; priority: string }[] = ${JSON.stringify(checks, null, 2)};\n`,
);
console.log(`${checks.length} проверки`);
