import { and, desc, eq, inArray } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, schema } from "@/db";
import type { SessionUser } from "./auth";
import { SECTIONS, sectionOf } from "./rules";

const { clients, audits, questions, answers, citations, findings } = schema;

export const ENGINE_LABELS: Record<string, string> = {
  chatgpt: "ChatGPT",
  "google-ai-overview": "Google AI Overview",
  "google-ai-mode": "Google AI Mode",
  gemini: "Gemini",
  perplexity: "Perplexity",
};

export const STATUS_ORDER = ["FAIL", "WARN", "PASS", "N/A"] as const;

/** Може ли потребителят да вижда този одит. */
function canSee(u: SessionUser, audit: { clientId: number; status: string }) {
  if (u.role === "admin") return true;
  return u.clientId === audit.clientId && audit.status === "published";
}

export async function listClientsWithLatest() {
  const rows = await db.select().from(clients).orderBy(clients.name);
  const all = await db.select().from(audits).orderBy(desc(audits.date));
  return rows.map((c) => ({
    ...c,
    audits: all.filter((a) => a.clientId === c.id),
  }));
}

export async function listAuditsFor(u: SessionUser) {
  const q = db
    .select({ audit: audits, client: clients })
    .from(audits)
    .innerJoin(clients, eq(audits.clientId, clients.id))
    .orderBy(desc(audits.date));
  if (u.role === "admin") return q;
  if (!u.clientId) return [];
  return q.where(and(eq(audits.clientId, u.clientId), eq(audits.status, "published")));
}

export async function getAudit(u: SessionUser, id: number) {
  const [row] = await db
    .select({ audit: audits, client: clients })
    .from(audits)
    .innerJoin(clients, eq(audits.clientId, clients.id))
    .where(eq(audits.id, id));
  if (!row || !canSee(u, row.audit)) notFound();

  const [qs, ans, fs] = await Promise.all([
    db.select().from(questions).where(eq(questions.auditId, id)).orderBy(questions.code),
    db.select().from(answers).where(eq(answers.auditId, id)).orderBy(answers.qCode, answers.engine),
    db.select().from(findings).where(eq(findings.auditId, id)),
  ]);
  const cits = ans.length
    ? await db.select().from(citations).where(inArray(citations.answerId, ans.map((a) => a.id)))
    : [];

  return { ...row, questions: qs, answers: ans, findings: fs, citations: cits, stats: computeStats(qs, ans, fs, cits) };
}

export type AuditData = Awaited<ReturnType<typeof getAudit>>;

type Q = typeof questions.$inferSelect;
type A = typeof answers.$inferSelect;
type F = typeof findings.$inferSelect;
type C = typeof citations.$inferSelect;

function pct(n: number, d: number) {
  return d ? Math.round((n / d) * 1000) / 10 : 0;
}

function countBy<T>(items: T[], key: (t: T) => string | null | undefined) {
  const m = new Map<string, number>();
  for (const it of items) {
    const k = key(it) || "—";
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

export function computeStats(qs: Q[], ans: A[], fs: F[], cits: C[]) {
  const qType = new Map(qs.map((q) => [q.code, q.type ?? ""]));
  const engines = [...new Set(ans.map((a) => a.engine))];

  const byEngine = engines.map((e) => {
    const list = ans.filter((a) => a.engine === e);
    const nb = list.filter((a) => qType.get(a.qCode) === "non-branded");
    const br = list.filter((a) => qType.get(a.qCode) === "branded");
    return {
      engine: e,
      label: ENGINE_LABELS[e] ?? e,
      total: list.length,
      mentioned: list.filter((a) => a.mentioned).length,
      recommended: list.filter((a) => a.recommended).length,
      visibility: pct(list.filter((a) => a.mentioned).length, list.length),
      visibilityNonBranded: pct(nb.filter((a) => a.mentioned).length, nb.length),
      visibilityBranded: pct(br.filter((a) => a.mentioned).length, br.length),
    };
  });

  const nonBranded = ans.filter((a) => qType.get(a.qCode) === "non-branded");
  const statusCounts = Object.fromEntries(
    STATUS_ORDER.map((s) => [s, fs.filter((f) => f.status === s).length]),
  ) as Record<(typeof STATUS_ORDER)[number], number>;

  const priorities = ["P1", "P2", "P3"].map((p) => ({
    priority: p,
    FAIL: fs.filter((f) => f.priority === p && f.status === "FAIL").length,
    WARN: fs.filter((f) => f.priority === p && f.status === "WARN").length,
    PASS: fs.filter((f) => f.priority === p && f.status === "PASS").length,
  }));

  const sections = SECTIONS.map(({ key, label }) => {
    const list = fs.filter((f) => sectionOf(f.ruleId) === key);
    const n = (status: string) => list.filter((f) => f.status === status).length;
    return { key, label, FAIL: n("FAIL"), WARN: n("WARN"), PASS: n("PASS"), "N/A": n("N/A") };
  });

  const competitors = countBy(
    ans.flatMap((a) => a.competitors.map((c) => ({ c }))),
    (x) => x.c,
  ).slice(0, 10);

  return {
    totalAnswers: ans.length,
    visibilityAll: pct(ans.filter((a) => a.mentioned).length, ans.length),
    visibilityNonBranded: pct(nonBranded.filter((a) => a.mentioned).length, nonBranded.length),
    nonBrandedTotal: nonBranded.length,
    nonBrandedMentioned: nonBranded.filter((a) => a.mentioned).length,
    byEngine,
    statusCounts,
    priorities,
    sections,
    owners: countBy(fs.filter((f) => f.status === "FAIL" || f.status === "WARN"), (f) => f.owner),
    citationTypes: countBy(cits, (c) => c.type),
    citationDomains: countBy(cits, (c) => c.domain).slice(0, 10),
    competitors,
    sentiment: countBy(ans.filter((a) => a.mentioned), (a) => a.sentiment),
  };
}
