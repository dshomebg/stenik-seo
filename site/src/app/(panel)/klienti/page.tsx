import Link from "next/link";
import AddClient from "@/components/AddClient";
import { Card, PageTitle, formatDate } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { listClientsWithLatest } from "@/lib/data";

export const metadata = { title: "Клиенти" };

export default async function ClientsPage() {
  await requireAdmin();
  const clients = await listClientsWithLatest();
  return (
    <>
      <PageTitle title="Клиенти" />
      <div className="mb-24">
        <Card title="Нов клиент">
          <AddClient />
        </Card>
      </div>
      <Card>
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>Клиент</th>
                <th>Домейн</th>
                <th>Категория</th>
                <th>Платформа</th>
                <th>Одити</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id}>
                  <td className="fw-semibold">{c.name}</td>
                  <td>{c.domain}</td>
                  <td>{c.category ?? "—"}</td>
                  <td>{c.platform ?? "—"}</td>
                  <td>
                    {c.audits.map((a) => (
                      <Link key={a.id} href={`/oditi/${a.id}`} className="me-12">
                        {formatDate(a.date)}
                      </Link>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
