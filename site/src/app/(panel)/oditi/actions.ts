"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";

/** Одобрение на одит: само екипът решава дали клиентът го вижда. */
export async function setAuditPublished(auditId: number, publish: boolean) {
  await requireAdmin();
  if (!Number.isInteger(auditId) || typeof publish !== "boolean") throw new Error("Невалидна заявка");
  await db
    .update(schema.audits)
    .set({ status: publish ? "published" : "draft" })
    .where(eq(schema.audits.id, auditId));
  revalidatePath("/", "layout");
}
