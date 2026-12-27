/**
 * Записва прочетените от скрийншотите числа.
 *   npm run keywords -- <файл.json>
 * { "domain": "…", "readFiles": [1, 2],
 *   "keywords": [{ "text": "…", "volume": 100, "difficulty": 10, "position": 5, "url": "/…" }] }
 * Липсващо поле не променя старата стойност.
 */
import "./env";
import { readFileSync } from "node:fs";
import { and, eq, inArray, sql as raw } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { z } from "zod";
import * as schema from "../src/db/schema";
import { normalizeKeyword } from "../src/lib/keywords";

const int = z.number().int().nonnegative().optional();
const input = z
  .object({
    domain: z.string(),
    readFiles: z.array(z.number().int()).default([]),
    keywords: z.array(z.object({ text: z.string().min(1), volume: int, difficulty: int, position: z.number().int().positive().optional(), url: z.string().optional() })),
  })
  .parse(JSON.parse(readFileSync(process.argv[2], "utf8")));

const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
const db = drizzle(sql, { schema });
const { keywords, reportFiles, clients } = schema;

const [client] = await db.select().from(clients).where(eq(clients.domain, input.domain));
if (!client) throw new Error(`Няма клиент с домейн ${input.domain}`);

await db.transaction(async (tx) => {
  for (const k of input.keywords) {
    const { text, ...values } = k;
    await tx
      .insert(keywords)
      .values({ clientId: client.id, text: normalizeKeyword(text), source: "serpstat", ...values })
      .onConflictDoUpdate({ target: [keywords.clientId, keywords.text], set: { ...values, updatedAt: raw`now()` } });
  }
  if (input.readFiles.length) {
    await tx.update(reportFiles).set({ status: "read" }).where(and(eq(reportFiles.clientId, client.id), inArray(reportFiles.id, input.readFiles)));
  }
});
await sql.end();
console.log(`${client.name}: ${input.keywords.length} думи, ${input.readFiles.length} прочетени снимки`);
