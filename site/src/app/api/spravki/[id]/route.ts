import { readFile } from "node:fs/promises";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { IMAGE_TYPES, reportPath } from "@/lib/reports";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return new Response("Not found", { status: 404 });
  const [row] = await db.select().from(schema.reportFiles).where(eq(schema.reportFiles.id, id));
  const body = row ? await readFile(reportPath(row.clientId, row.file)).catch(() => null) : null;
  if (!row || !body) return new Response("Not found", { status: 404 });
  return new Response(body, {
    headers: { "Content-Type": IMAGE_TYPES[row.file.split(".").pop()!], "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff" },
  });
}
