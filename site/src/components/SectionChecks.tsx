"use client";

import { Fragment, useState } from "react";
import { Card, StatusBadge } from "./ui";

export type CheckRow = {
  key: string;
  id: string;
  title: string;
  priority: string;
  impact: string;
  status: string | null;
  problem: string | null;
  fix: string | null;
  owner: string | null;
  url: string | null;
  extracted: string | null;
  expected: string | null;
};

const isProblem = (r: CheckRow) => r.status === "FAIL" || r.status === "WARN";

export default function SectionChecks({ groups, hasAudit }: { groups: { label: string; rows: CheckRow[] }[]; hasAudit: boolean }) {
  const [onlyProblems, setOnlyProblems] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      {hasAudit && (
        <div className="nav-tabs-app mb-16">
          <button type="button" aria-pressed={!onlyProblems} className={onlyProblems ? "" : "active"} onClick={() => setOnlyProblems(false)}>
            Всички проверки
          </button>
          <button type="button" aria-pressed={onlyProblems} className={onlyProblems ? "active" : ""} onClick={() => setOnlyProblems(true)}>
            Само проблемите
          </button>
        </div>
      )}
      <div className="d-grid gap-4">
        {groups.map((g) => {
          const rows = onlyProblems ? g.rows.filter(isProblem) : g.rows;
          if (!rows.length) return null;
          return (
            <Card key={g.label} title={g.label} action={<span className="text-sm text-secondary-light">{rows.length}</span>}>
              <div className="table-responsive">
                <table className="table align-middle mb-0 checks-table">
                  <thead>
                    <tr>
                      <th>Код</th>
                      <th>Какво проверяваме</th>
                      {hasAudit && <th>Резултат</th>}
                      {hasAudit && <th>Проблем и решение</th>}
                      <th>Приоритет</th>
                      <th>Влияе на</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const more = r.url || r.extracted || r.expected || r.owner;
                      return (
                        <Fragment key={r.key}>
                          <tr className="finding-row">
                            <td className="text-nowrap fw-semibold">{r.id}</td>
                            <td>{r.title}</td>
                            {hasAudit && (
                              <td className="text-nowrap">
                                {r.status ? <StatusBadge status={r.status} /> : <span className="text-secondary-light">без резултат</span>}
                              </td>
                            )}
                            {hasAudit && (
                              <td>
                                {r.status !== "PASS" && r.problem}
                                {isProblem(r) && r.fix && (
                                  <div className="mt-8">
                                    <strong>Решение:</strong> {r.fix}
                                  </div>
                                )}
                                {isProblem(r) && more && (
                                  <button
                                    type="button"
                                    className="btn btn-link btn-sm p-0 mt-8"
                                    aria-expanded={open === r.key}
                                    onClick={() => setOpen(open === r.key ? null : r.key)}
                                  >
                                    {open === r.key ? "Скрий доказателството" : "Виж доказателството"}
                                  </button>
                                )}
                              </td>
                            )}
                            <td>{r.priority}</td>
                            <td className="text-nowrap">{r.impact}</td>
                          </tr>
                          {open === r.key && (
                            <tr className="finding-row bg-neutral-50">
                              <td colSpan={6}>
                                {[
                                  ["Адрес", r.url],
                                  ["Намерено", r.extracted],
                                  ["Очаквано", r.expected],
                                  ["Отговорник", r.owner],
                                ].map(([label, v]) =>
                                  v ? (
                                    <div key={label} className="mb-8">
                                      <strong>{label}:</strong> {v}
                                    </div>
                                  ) : null,
                                )}
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
