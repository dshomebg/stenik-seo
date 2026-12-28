/**
 * Качва папка с одит в базата.
 *   npm run import -- <път до audits/<домейн>/<ГГГГ-ММ-ДД>>
 * Одитът винаги влиза като чернова; клиентът го вижда след одобрение в панела.
 * Повторното качване на същия одит го заменя изцяло и го връща в чернова.
 */
import "./env";
import { chmod, cp, readdir, readFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";

const { positionals } = parseArgs({ allowPositionals: true });
const dir = path.resolve(positionals[0] ?? "");
if (!positionals[0] || !existsSync(dir)) {
  console.error("Посочете папката на одита: audits/<домейн>/<ГГГГ-ММ-ДД>");
  process.exit(1);
}
const date = path.basename(dir);
const domain = path.basename(path.dirname(dir));
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
  console.error(`Името на папката трябва да е дата, а е „${date}“.`);
  process.exit(1);
}

const readText = async (p: string) => (existsSync(path.join(dir, p)) ? readFile(path.join(dir, p), "utf8") : null);
const readJson = async <T>(p: string): Promise<T | null> => {
  const t = await readText(p);
  return t ? (JSON.parse(t) as T) : null;
};

/** Взима стойност от реда на таблица в klient.md: | Поле | Стойност | */
function field(md: string | null, name: string) {
  if (!md) return null;
  const row = md.split("\n").find((l) => l.startsWith(`| ${name}`));
  return row?.split("|")[2]?.trim() || null;
}

const clientMd = await readText("klient.md");
const brandField = field(clientMd, "Бранд и алтернативни имена");
const names = brandField?.split(";").map((s) => s.trim()).filter(Boolean) ?? [];
const name = names[0] ?? domain;

type Question = { id: string; text: string; type?: string; stage?: string; source?: string };
type Answer = {
  q: string;
  engine: string;
  date?: string;
  web_search?: boolean;
  answer_text?: string;
  mentioned?: boolean;
  recommended?: boolean;
  position?: number | null;
  sentiment?: string;
  competitors?: string[];
  inaccuracies?: string[];
  citations?: { url: string; domain?: string; type?: string; title?: string }[];
  screenshot?: string;
  valid?: boolean;
  [k: string]: unknown;
};
type Finding = {
  id: string;
  status: string;
  priority?: string;
  url?: string;
  extracted?: string;
  expected?: string;
  evidence?: string;
  problem?: string;
  fix?: string;
  owner?: string;
  effort?: string;
};

const vaprosi = await readJson<{ questions: Question[] }>("vaprosi.json");
const answersRaw = ((await readText("ai/otgovori.jsonl")) ?? "")
  .split("\n")
  .filter((l) => l.trim())
  .map((l) => JSON.parse(l) as Answer)
  .filter((a) => a.valid !== false);

const nahodkiDir = path.join(dir, "nahodki");
const agentFiles = existsSync(nahodkiDir) ? (await readdir(nahodkiDir)).filter((f) => f.endsWith(".json")) : [];
const agentData = await Promise.all(
  agentFiles.map(async (f) => ({
    agent: path.basename(f, ".json"),
    data: JSON.parse(await readFile(path.join(nahodkiDir, f), "utf8")) as { findings: Finding[] },
  })),
);

const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
const db = drizzle(sql, { schema });

const auditId = await db.transaction(async (tx) => {
  const [client] = await tx
    .insert(schema.clients)
    .values({ name, domain, aliases: names, category: field(clientMd, "Категория и продукти"), platform: field(clientMd, "Платформа") })
    .onConflictDoUpdate({
      target: schema.clients.domain,
      set: { aliases: names, category: field(clientMd, "Категория и продукти"), platform: field(clientMd, "Платформа") },
    })
    .returning();

  // Заменяме стария вариант на същия одит, ако има такъв.
  await tx.delete(schema.audits).where(and(eq(schema.audits.clientId, client.id), eq(schema.audits.date, date)));

  const [audit] = await tx
    .insert(schema.audits)
    .values({
      clientId: client.id,
      date,
      status: "draft",
      reportMd: await readText("report.md"),
      clientMd,
    })
    .returning();

  if (vaprosi?.questions.length) {
    await tx.insert(schema.questions).values(
      vaprosi.questions.map((q) => ({
        auditId: audit.id,
        code: q.id,
        text: q.text,
        type: q.type,
        stage: q.stage,
        source: q.source,
      })),
    );
  }

  for (const a of answersRaw) {
    const { q, engine, date: at, web_search, answer_text, mentioned, recommended, position, sentiment, competitors, inaccuracies, citations, screenshot, ...extra } = a;
    const [row] = await tx
      .insert(schema.answers)
      .values({
        auditId: audit.id,
        qCode: q,
        engine,
        answeredAt: at,
        webSearch: web_search,
        answerText: answer_text,
        mentioned: !!mentioned,
        recommended: !!recommended,
        position: typeof position === "number" ? position : null,
        sentiment,
        competitors: competitors ?? [],
        inaccuracies: inaccuracies ?? [],
        screenshot: screenshot ?? null,
        extra,
      })
      .returning({ id: schema.answers.id });
    if (citations?.length) {
      await tx.insert(schema.citations).values(
        citations.map((c) => ({ answerId: row.id, url: c.url, domain: c.domain, type: c.type, title: c.title })),
      );
    }
  }

  const fRows = agentData.flatMap(({ agent, data }) =>
    data.findings.map((f) => ({
      auditId: audit.id,
      agent,
      ruleId: f.id,
      status: f.status,
      priority: f.priority,
      url: f.url,
      extracted: f.extracted,
      expected: f.expected,
      evidence: f.evidence,
      problem: f.problem,
      fix: f.fix,
      owner: f.owner,
      effort: f.effort,
    })),
  );
  if (fRows.length) await tx.insert(schema.findings).values(fRows);

  return audit.id;
});
await sql.end();

// Скрийншотите отиват в папката с файлове, под номера на одита.
const filesRoot = path.resolve(process.env.FILES_DIR ?? "./data/files", String(auditId));
await rm(filesRoot, { recursive: true, force: true });
if (existsSync(path.join(dir, "ai", "screens"))) {
  await cp(path.join(dir, "ai", "screens"), path.join(filesRoot, "ai", "screens"), { recursive: true });
}
if (existsSync(path.join(dir, "report.pdf"))) {
  await cp(path.join(dir, "report.pdf"), path.join(filesRoot, "report.pdf"));
}
// Приложението работи с друг потребител — файловете трябва да са четими за него.
async function openUp(p: string): Promise<void> {
  if (!existsSync(p)) return;
  const entries = await readdir(p, { withFileTypes: true });
  await chmod(p, 0o755);
  for (const e of entries) {
    const full = path.join(p, e.name);
    if (e.isDirectory()) await openUp(full);
    else await chmod(full, 0o644);
  }
}
await openUp(path.dirname(filesRoot));

console.log(
  `Качен одит №${auditId}: ${name} (${domain}) от ${date} · ${vaprosi?.questions.length ?? 0} въпроса · ${answersRaw.length} отговора · ` +
    `${agentData.reduce((n, a) => n + a.data.findings.length, 0)} находки · чернова, чака одобрение в панела`,
);
