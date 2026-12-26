import Link from "next/link";
import { notFound } from "next/navigation";
import { AiCharts } from "@/components/AuditOverview";
import SectionChecks, { type CheckRow } from "@/components/SectionChecks";
import { Card, Kpi, PageTitle, formatDate } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { CHECKS } from "@/lib/checks";
import { getAudit, listAuditsFor } from "@/lib/data";
import { GROUP_LABELS, SECTIONS, impactOf, sectionOf } from "@/lib/rules";

type Props = { params: Promise<{ key: string }>; searchParams: Promise<{ odit?: string }> };

export async function generateMetadata({ params }: Props) {
  const { key } = await params;
  return { title: SECTIONS.find((s) => s.key === key)?.label ?? "Раздел" };
}

export default async function SectionPage({ params, searchParams }: Props) {
  const user = await requireUser();
  const { key } = await params;
  const { odit } = await searchParams;
  const section = SECTIONS.find((s) => s.key === key);
  if (!section) notFound();

  const list = await listAuditsFor(user);
  const auditId = odit ? Number(odit) : list[0]?.audit.id;
  if (auditId !== undefined && !Number.isInteger(auditId)) notFound();
  const data = auditId === undefined ? null : await getAudit(user, auditId);

  const checks = CHECKS.filter((c) => sectionOf(c.id) === key);
  const findings = data?.findings.filter((f) => sectionOf(f.ruleId) === key) ?? [];
  const count = (s: string) => findings.filter((f) => f.status === s).length;

  const rows = checks.flatMap((c): CheckRow[] => {
    const base = { id: c.id, title: c.title, impact: impactOf(c.id) ?? "—" };
    const hits = findings.filter((f) => f.ruleId === c.id);
    if (!hits.length) {
      return [{ ...base, key: c.id, priority: c.priority, status: null, problem: null, fix: null, owner: null, url: null, extracted: null, expected: null }];
    }
    return hits.map((f) => ({
      ...base,
      key: `${c.id}-${f.id}`,
      priority: f.priority ?? c.priority,
      status: f.status,
      problem: f.problem,
      fix: f.fix,
      owner: f.owner,
      url: f.url,
      extracted: f.extracted,
      expected: f.expected,
    }));
  });
  const groups = Object.entries(GROUP_LABELS)
    .map(([prefix, label]) => ({ label, rows: rows.filter((r) => r.id.startsWith(`${prefix}-`)) }))
    .filter((g) => g.rows.length);

  return (
    <>
      <PageTitle
        title={section.label}
        sub={section.question}
        action={
          data && (
            <Link href={`/oditi/${data.audit.id}`} className="btn btn-outline-primary radius-12">
              Целият одит
            </Link>
          )
        }
      />

      {list.length > 1 && (
        <nav className="nav-tabs-app mb-24" aria-label="Избор на одит">
          {list.map(({ audit, client }) => (
            <Link key={audit.id} href={`/razdel/${key}?odit=${audit.id}`} className={audit.id === auditId ? "active" : ""}>
              {client.name} · {formatDate(audit.date)}
            </Link>
          ))}
        </nav>
      )}

      {data ? (
        <>
          <p className="text-secondary-light">
            {data.client.name} · одит от {formatDate(data.audit.date)}
          </p>
          <div className="row gy-20-px mb-24">
            <div className="col-sm-6 col-xxl-3">
              <Kpi label="Проблеми (FAIL)" value={<span className="text-danger-600">{count("FAIL")}</span>} />
            </div>
            <div className="col-sm-6 col-xxl-3">
              <Kpi label="За внимание (WARN)" value={count("WARN")} />
            </div>
            <div className="col-sm-6 col-xxl-3">
              <Kpi label="Наред (PASS)" value={count("PASS")} />
            </div>
            <div className="col-sm-6 col-xxl-3">
              <Kpi label="Проверки в раздела" value={checks.length} hint={`${count("N/A")} неприложими или без достъп`} />
            </div>
          </div>
          {key === "ai" && <AiCharts stats={data.stats} />}
        </>
      ) : (
        <Card className="mb-24">
          <p className="mb-0 text-secondary-light">Още няма одит. Това са проверките, които правим в този раздел ({checks.length}).</p>
        </Card>
      )}

      <SectionChecks groups={groups} hasAudit={!!data} />
    </>
  );
}
