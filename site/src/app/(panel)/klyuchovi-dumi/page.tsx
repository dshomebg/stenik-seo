import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import AddClient from "@/components/AddClient";
import { AddKeywords, CopyWords, DeleteKeyword } from "@/components/KeywordTools";
import ReportUpload from "@/components/ReportUpload";
import { Card, PageTitle } from "@/components/ui";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { advice } from "@/lib/keywords";
import { REPORT_KINDS } from "@/lib/reports";

export const metadata = { title: "Ключови думи" };

const SOURCES: Record<string, string> = { bot: "ботът", client: "клиентът", serpstat: "Serpstat" };

export default async function KeywordsPage({ searchParams }: { searchParams: Promise<{ klient?: string }> }) {
  await requireAdmin();
  const { klient } = await searchParams;
  const clients = await db.select().from(schema.clients).orderBy(schema.clients.name);
  const client = klient ? clients.find((c) => c.id === Number(klient)) : clients[0];
  if (klient && !client) notFound();

  if (!client) {
    return (
      <>
        <PageTitle title="Ключови думи" sub="Какво търсят хората и къде е клиентът" />
        <Card title="Първо добави клиент">
          <AddClient />
        </Card>
      </>
    );
  }

  const [words, files] = await Promise.all([
    db.select().from(schema.keywords).where(eq(schema.keywords.clientId, client.id)),
    db.select().from(schema.reportFiles).where(eq(schema.reportFiles.clientId, client.id)).orderBy(asc(schema.reportFiles.id)),
  ]);
  words.sort((a, b) => (b.volume ?? -1) - (a.volume ?? -1) || a.id - b.id);
  const hasPositions = words.some((w) => w.position !== null);
  const missing = words.filter((w) => w.volume === null);

  return (
    <>
      <PageTitle title="Ключови думи" sub={`Какво търсят хората и къде е ${client.name} (${client.domain})`} />

      {clients.length > 1 && (
        <nav className="nav-tabs-app mb-24" aria-label="Избор на клиент">
          {clients.map((c) => (
            <Link key={c.id} href={`/klyuchovi-dumi?klient=${c.id}`} className={c.id === client.id ? "active" : ""}>
              {c.name}
            </Link>
          ))}
        </nav>
      )}

      <div className="row gy-20-px mb-24">
        {REPORT_KINDS.map((k) => (
          <div key={k.key} className="col-xl-6">
            <ReportUpload
              key={`${client.id}-${k.key}`}
              clientId={client.id}
              kind={k.key}
              label={k.label}
              help={k.help}
              files={files.filter((f) => f.kind === k.key).map(({ id, status }) => ({ id, status }))}
            />
          </div>
        ))}
      </div>

      <div className="mb-24">
        <Card title="Добави думи">
          <AddKeywords key={client.id} clientId={client.id} />
        </Card>
      </div>

      <Card title={`Думи (${words.length})`} action={missing.length > 0 && <CopyWords words={missing.map((w) => w.text)} />}>
        {words.length ? (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Дума</th>
                  <th>Търсения/месец</th>
                  <th>Трудност</th>
                  <th>Позиция</th>
                  <th>Страница</th>
                  <th>Откъде е</th>
                  <th>Какво да се направи</th>
                  <th aria-label="Изтриване" />
                </tr>
              </thead>
              <tbody>
                {words.map((w) => (
                  <tr key={w.id} className="finding-row">
                    <td className="fw-semibold">{w.text}</td>
                    <td>{w.volume?.toLocaleString("bg-BG") ?? <span className="text-secondary-light">няма данни</span>}</td>
                    <td>{w.difficulty ?? "—"}</td>
                    <td>{w.position ?? "—"}</td>
                    <td className="text-break">{w.url ?? "—"}</td>
                    <td>
                      {SOURCES[w.source] ?? w.source}
                      {w.requestedByClient && w.source !== "client" && <div className="text-xs">искана от клиента</div>}
                    </td>
                    <td>{advice(w, hasPositions)}</td>
                    <td>
                      <DeleteKeyword id={w.id} text={w.text} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-secondary-light mb-0">Още няма думи. Постави списъка от бота горе.</p>
        )}
      </Card>
    </>
  );
}
