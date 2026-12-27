"use server";

import { rm } from "node:fs/promises";
import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { normalizeKeyword } from "@/lib/keywords";
import { reportPath } from "@/lib/reports";

const { clients, keywords, reportFiles } = schema;

/** Добавя думи, по една на ред. Дума, която вече я има, само се отбелязва като искана от клиента. */
export async function addKeywords(clientId: number, text: string, byClient: boolean) {
  await requireAdmin();
  if (!Number.isInteger(clientId)) throw new Error("Невалидна заявка");
  const words = [...new Set(String(text).split(/\r?\n/).map(normalizeKeyword))].filter((w) => w && w.length <= 120).slice(0, 500);
  if (!words.length) return;
  const requested = byClient === true;
  await db
    .insert(keywords)
    .values(words.map((w) => ({ clientId, text: w, source: requested ? "client" : "bot", requestedByClient: requested })))
    .onConflictDoUpdate({
      target: [keywords.clientId, keywords.text],
      set: { requestedByClient: sql`${keywords.requestedByClient} or excluded.requested_by_client` },
    });
  revalidatePath("/klyuchovi-dumi");
}

export async function deleteKeyword(id: number) {
  await requireAdmin();
  if (!Number.isInteger(id)) throw new Error("Невалидна заявка");
  await db.delete(keywords).where(eq(keywords.id, id));
  revalidatePath("/klyuchovi-dumi");
}

export async function deleteReportFile(id: number) {
  await requireAdmin();
  if (!Number.isInteger(id)) throw new Error("Невалидна заявка");
  const [row] = await db.delete(reportFiles).where(eq(reportFiles.id, id)).returning();
  if (row) await rm(reportPath(row.clientId, row.file), { force: true });
  revalidatePath("/klyuchovi-dumi");
}

export async function addClient(name: string, domainInput: string): Promise<{ id?: number; error?: string }> {
  await requireAdmin();
  const title = String(name).trim();
  const domain = String(domainInput).trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  if (!title || !/^[\p{L}\p{N}-]+(\.[\p{L}\p{N}-]+)+$/u.test(domain)) return { error: "Попълни име и домейн, например gabinashop.com." };
  const [row] = await db.insert(clients).values({ name: title, domain, aliases: [title] }).onConflictDoNothing().returning({ id: clients.id });
  if (!row) return { error: "Клиент с този домейн вече има." };
  revalidatePath("/", "layout");
  return { id: row.id };
}
