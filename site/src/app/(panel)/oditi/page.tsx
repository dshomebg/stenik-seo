import Link from "next/link";
import { Card, PageTitle, formatDate } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { listAuditsFor } from "@/lib/data";

export const metadata = { title: "Одити" };

export default async function AuditsPage() {
  const user = await requireUser();
  const rows = await listAuditsFor(user);
  return (
    <>
      <PageTitle title="Одити" />
      <Card>
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>Дата</th>
                <th>Клиент</th>
                <th>Домейн</th>
                {user.role === "admin" && <th>Статус</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ audit, client }) => (
                <tr key={audit.id}>
                  <td>
                    <Link href={`/oditi/${audit.id}`} className="fw-semibold">
                      {formatDate(audit.date)}
                    </Link>
                  </td>
                  <td>{client.name}</td>
                  <td>{client.domain}</td>
                  {user.role === "admin" && <td>{audit.status === "published" ? "публикуван" : "чернова"}</td>}
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={4} className="text-secondary-light">
                    Няма одити.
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
