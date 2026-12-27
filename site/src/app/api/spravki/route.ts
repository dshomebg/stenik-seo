import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { MAX_FILE, REPORT_KINDS, imageExt, reportPath } from "@/lib/reports";

const fail = (error: string, status = 400) => Response.json({ error }, { status });

/** Качване на скрийншот от Serpstat; само за екипа. */
export async function POST(req: Request) {
  await requireAdmin();
  const form = await req.formData().catch(() => null);
  const clientId = Number(form?.get("clientId"));
  const kind = String(form?.get("kind"));
  const upload = form?.get("file");
  if (!Number.isInteger(clientId) || !REPORT_KINDS.some((k) => k.key === kind) || !(upload instanceof File)) return fail("Невалидна заявка.");
  if (upload.size > MAX_FILE) return fail("Снимката е над 10 MB.");

  const body = new Uint8Array(await upload.arrayBuffer());
  const ext = imageExt(body);
  if (!ext) return fail("Приемат се само снимки: PNG, JPG или WebP.");
  const [client] = await db.select({ id: schema.clients.id }).from(schema.clients).where(eq(schema.clients.id, clientId));
  if (!client) return fail("Няма такъв клиент.", 404);

  const file = `${randomUUID()}.${ext}`;
  const target = reportPath(clientId, file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, body);
  await db.insert(schema.reportFiles).values({ clientId, kind, file });
  return Response.json({ ok: true });
}
