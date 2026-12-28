import { existsSync } from "node:fs";
import Link from "next/link";
import { marked } from "marked";
import { FileSpreadsheet, FileText } from "lucide-react";
import AuditOverview from "@/components/AuditOverview";
import FindingsTable from "@/components/FindingsTable";
import PublishButton from "@/components/PublishButton";
import { Card, PageTitle, StatusBadge, formatDate } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { ENGINE_LABELS, getAudit } from "@/lib/data";
import { auditPdfPath } from "@/lib/pdf";

const TABS = [
  { key: "obzor", label: "Обзор" },
  { key: "nahodki", label: "Находки" },
  { key: "otgovori", label: "AI отговори" },
  { key: "vaprosi", label: "Въпроси" },
  { key: "report", label: "Репорт" },
] as const;

export async function generateMetadata() {
  return { title: "Одит" };
}

export default async function AuditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const { tab = "obzor" } = await searchParams;
  const data = await getAudit(user, Number(id));
  const { audit, client } = data;

  return (
    <>
      <PageTitle
        title={`${client.name} · одит от ${formatDate(audit.date)}`}
        sub={
          <>
            {client.domain}
            {user.role === "admin" && (
              <span className={`ms-12 badge ${audit.status === "published" ? "bg-success" : "bg-secondary"}`}>
                {audit.status === "published" ? "публикуван" : "чернова"}
              </span>
            )}
          </>
        }
        action={
          <div className="d-flex flex-wrap gap-2">
            {user.role === "admin" && (
              <PublishButton auditId={audit.id} published={audit.status === "published"} clientName={client.name} />
            )}
            {existsSync(auditPdfPath(audit.id)) && (
              <a href={`/api/oditi/${audit.id}/pdf`} className="btn btn-primary radius-12 d-inline-flex align-items-center gap-2">
                <FileText size={18} /> Свали PDF
              </a>
            )}
            <a href={`/api/oditi/${audit.id}/excel`} className="btn btn-outline-primary radius-12 d-inline-flex align-items-center gap-2">
              <FileSpreadsheet size={18} /> Excel
            </a>
          </div>
        }
      />

      <nav className="nav-tabs-app mb-24">
        {TABS.map((t) => (
          <Link key={t.key} href={`?tab=${t.key}`} className={tab === t.key ? "active" : ""} scroll={false}>
            {t.label}
          </Link>
        ))}
      </nav>

      {tab === "obzor" && <AuditOverview stats={data.stats} />}

      {tab === "nahodki" && (
        <Card>
          <FindingsTable findings={data.findings} />
        </Card>
      )}

      {tab === "otgovori" && (
        <Card>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Въпрос</th>
                  <th>Система</th>
                  <th>Споменат</th>
                  <th>Препоръчан</th>
                  <th>Позиция</th>
                  <th>Тон</th>
                  <th>Отговор</th>
                </tr>
              </thead>
              <tbody>
                {data.answers.map((a) => {
                  const q = data.questions.find((x) => x.code === a.qCode);
                  return (
                    <tr key={a.id} className="finding-row">
                      <td className="text-nowrap">
                        <strong>{a.qCode}</strong>
                        <div className="text-xs text-secondary-light" style={{ maxWidth: 220 }}>
                          {q?.text}
                        </div>
                      </td>
                      <td className="text-nowrap">{ENGINE_LABELS[a.engine] ?? a.engine}</td>
                      <td>{a.mentioned ? "да" : "не"}</td>
                      <td>{a.recommended ? "да" : "не"}</td>
                      <td>{a.position ?? "—"}</td>
                      <td>{a.sentiment ?? "—"}</td>
                      <td>
                        <div className="answer-text">{a.answerText}</div>
                        {a.screenshot && (
                          <a href={`/api/files/${audit.id}/${a.screenshot}`} target="_blank" rel="noreferrer" className="text-sm">
                            скрийншот
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "vaprosi" && (
        <Card>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Код</th>
                  <th>Въпрос</th>
                  <th>Вид</th>
                  <th>Етап</th>
                  <th>Споменат в</th>
                </tr>
              </thead>
              <tbody>
                {data.questions.map((q) => {
                  const hits = data.answers.filter((a) => a.qCode === q.code);
                  return (
                    <tr key={q.id}>
                      <td>{q.code}</td>
                      <td>{q.text}</td>
                      <td>{q.type === "branded" ? "с марката" : "общ"}</td>
                      <td>{q.stage}</td>
                      <td className="text-nowrap">
                        {hits.map((a) => (
                          <span key={a.id} className="me-8" title={ENGINE_LABELS[a.engine] ?? a.engine}>
                            <StatusBadge status={a.mentioned ? "PASS" : "FAIL"} />
                          </span>
                        ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "report" && (
        <Card>
          {audit.reportMd ? (
            <div className="report-md" dangerouslySetInnerHTML={{ __html: await marked.parse(audit.reportMd) }} />
          ) : (
            <p className="text-secondary-light mb-0">Репортът още не е качен.</p>
          )}
        </Card>
      )}
    </>
  );
}
