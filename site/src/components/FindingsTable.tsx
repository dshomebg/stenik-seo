"use client";

import { Fragment, useMemo, useState } from "react";
import { IMPACTS, SECTIONS, impactOf, sectionLabel, sectionOf } from "@/lib/rules";
import { StatusBadge } from "./ui";

type Finding = {
  id: number;
  agent: string;
  ruleId: string;
  status: string;
  priority: string | null;
  url: string | null;
  problem: string | null;
  fix: string | null;
  owner: string | null;
  effort: string | null;
  extracted: string | null;
  expected: string | null;
};

const STATUS_RANK: Record<string, number> = { FAIL: 0, WARN: 1, PASS: 2, "N/A": 3 };

export default function FindingsTable({ findings }: { findings: Finding[] }) {
  const [status, setStatus] = useState("FAIL+WARN");
  const [section, setSection] = useState("");
  const [impact, setImpact] = useState("");
  const [priority, setPriority] = useState("");
  const [owner, setOwner] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  const owners = useMemo(() => [...new Set(findings.map((f) => f.owner).filter(Boolean))] as string[], [findings]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return findings
      .filter((f) => (status === "FAIL+WARN" ? f.status === "FAIL" || f.status === "WARN" : !status || f.status === status))
      .filter((f) => !section || sectionOf(f.ruleId) === section)
      .filter((f) => !impact || impactOf(f.ruleId) === impact)
      .filter((f) => !priority || f.priority === priority)
      .filter((f) => !owner || f.owner === owner)
      .filter(
        (f) =>
          !needle ||
          [f.ruleId, f.problem, f.fix, f.url].some((x) => x?.toLowerCase().includes(needle)),
      )
      .sort(
        (a, b) =>
          (a.priority ?? "P9").localeCompare(b.priority ?? "P9") ||
          (STATUS_RANK[a.status] ?? 9) - (STATUS_RANK[b.status] ?? 9) ||
          a.ruleId.localeCompare(b.ruleId),
      );
  }, [findings, status, section, impact, priority, owner, q]);

  return (
    <>
      <div className="d-flex flex-wrap gap-3 mb-16">
        <select className="form-select w-auto radius-12" value={section} onChange={(e) => setSection(e.target.value)} aria-label="Раздел">
          <option value="">Всички раздели</option>
          {SECTIONS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
        <select className="form-select w-auto radius-12" value={impact} onChange={(e) => setImpact(e.target.value)} aria-label="Влияе на">
          <option value="">Влияе на: всички</option>
          {IMPACTS.map((i) => (
            <option key={i} value={i}>
              Влияе на: {i}
            </option>
          ))}
        </select>
        <select className="form-select w-auto radius-12" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Статус">
          <option value="FAIL+WARN">FAIL и WARN</option>
          <option value="">Всички статуси</option>
          <option value="FAIL">FAIL</option>
          <option value="WARN">WARN</option>
          <option value="PASS">PASS</option>
          <option value="N/A">N/A</option>
        </select>
        <select className="form-select w-auto radius-12" value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Приоритет">
          <option value="">Всички приоритети</option>
          <option value="P1">P1</option>
          <option value="P2">P2</option>
          <option value="P3">P3</option>
        </select>
        <select className="form-select w-auto radius-12" value={owner} onChange={(e) => setOwner(e.target.value)} aria-label="Отговорник">
          <option value="">Всички отговорници</option>
          {owners.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <input
          className="form-control w-auto radius-12"
          placeholder="Търсене…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Търсене"
        />
        <span className="align-self-center text-secondary-light text-sm">{rows.length} находки</span>
      </div>

      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Правило</th>
              <th>Раздел</th>
              <th>Влияе на</th>
              <th>Статус</th>
              <th>Приоритет</th>
              <th>Проблем</th>
              <th>Какво да се направи</th>
              <th>Отговорник</th>
              <th>Усилие</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((f) => (
              <Fragment key={f.id}>
                <tr className="finding-row" style={{ cursor: "pointer" }} onClick={() => setOpen(open === f.id ? null : f.id)}>
                  <td className="text-nowrap fw-semibold">{f.ruleId}</td>
                  <td>{sectionLabel(f.ruleId)}</td>
                  <td className="text-nowrap">{impactOf(f.ruleId) ?? "—"}</td>
                  <td>
                    <StatusBadge status={f.status} />
                  </td>
                  <td>{f.priority}</td>
                  <td>{f.problem}</td>
                  <td>{f.fix}</td>
                  <td>{f.owner}</td>
                  <td>{f.effort}</td>
                </tr>
                {open === f.id && (
                  <tr className="finding-row bg-neutral-50">
                    <td colSpan={9}>
                      {f.url && (
                        <div className="mb-8">
                          <strong>Адрес:</strong> {f.url}
                        </div>
                      )}
                      {f.extracted && (
                        <div className="mb-8">
                          <strong>Намерено:</strong> {f.extracted}
                        </div>
                      )}
                      {f.expected && (
                        <div>
                          <strong>Очаквано:</strong> {f.expected}
                        </div>
                      )}
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
