import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, Kpi, PageTitle, formatDate } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { CHECKS } from "@/lib/checks";
import { getAudit, listAuditsFor, listClientsWithLatest } from "@/lib/data";
import { SECTIONS, sectionOf } from "@/lib/rules";

export default async function Home() {
  const user = await requireUser();

  if (user.role !== "admin") {
    const list = await listAuditsFor(user);
    if (list.length) redirect(`/oditi/${list[0].audit.id}`);
    return (
      <>
        <PageTitle title="Вашите одити" />
        <Card>
          <p className="mb-0 text-secondary-light">Все още няма публикуван одит. Ще ви уведомим, когато е готов.</p>
        </Card>
      </>
    );
  }

  const clients = await listClientsWithLatest();
  const latest = await Promise.all(
    clients.filter((c) => c.audits[0]).map(async (c) => ({ c, data: await getAudit(user, c.audits[0].id) })),
  );
  const auditsCount = clients.reduce((n, c) => n + c.audits.length, 0);
  const avgVis = latest.length
    ? Math.round((latest.reduce((n, l) => n + l.data.stats.visibilityNonBranded, 0) / latest.length) * 10) / 10
    : 0;
  const openP1 = latest.reduce((n, l) => n + (l.data.stats.priorities.find((p) => p.priority === "P1")?.FAIL ?? 0), 0);

  return (
    <>
      <PageTitle title="Табло" sub="Последният одит на всеки клиент" />
      <div className="row gy-20-px mb-24">
        <div className="col-sm-6 col-xxl-3">
          <Kpi label="Клиенти" value={clients.length} />
        </div>
        <div className="col-sm-6 col-xxl-3">
          <Kpi label="Одити" value={auditsCount} />
        </div>
        <div className="col-sm-6 col-xxl-3">
          <Kpi label="Средна видимост (общи въпроси)" value={`${avgVis}%`} />
        </div>
        <div className="col-sm-6 col-xxl-3">
          <Kpi label="Спешни проблеми (P1 FAIL)" value={openP1} />
        </div>
      </div>

      <div className="row gy-20-px mb-24">
        {SECTIONS.map((s) => {
          const sum = (k: "FAIL" | "WARN") =>
            latest.reduce((n, l) => n + (l.data.stats.sections.find((x) => x.key === s.key)?.[k] ?? 0), 0);
          return (
            <div key={s.key} className="col-sm-6 col-xxl-3">
              <Card title={<Link href={`/razdel/${s.key}`}>{s.label}</Link>}>
                <p className="text-secondary-light mb-8">{s.question}</p>
                <div className="fw-semibold">
                  {latest.length
                    ? `${sum("FAIL")} проблема · ${sum("WARN")} за внимание`
                    : `${CHECKS.filter((c) => sectionOf(c.id) === s.key).length} проверки`}
                </div>
              </Card>
            </div>
          );
        })}
      </div>

      <Card title="Клиенти">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>Клиент</th>
                <th>Последен одит</th>
                <th>Видимост (общи)</th>
                <th>FAIL</th>
                <th>WARN</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              {latest.map(({ c, data }) => (
                <tr key={c.id}>
                  <td>
                    <Link href={`/oditi/${data.audit.id}`} className="fw-semibold">
                      {c.name}
                    </Link>
                    <div className="text-xs text-secondary-light">{c.domain}</div>
                  </td>
                  <td>{formatDate(data.audit.date)}</td>
                  <td>{data.stats.visibilityNonBranded}%</td>
                  <td className="text-danger-600 fw-semibold">{data.stats.statusCounts.FAIL}</td>
                  <td>{data.stats.statusCounts.WARN}</td>
                  <td>{data.audit.status === "published" ? "публикуван" : "чернова"}</td>
                </tr>
              ))}
              {!latest.length && (
                <tr>
                  <td colSpan={6} className="text-secondary-light">
                    Още няма качени одити.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
