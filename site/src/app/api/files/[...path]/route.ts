import { readFile } from "node:fs/promises";
import path from "node:path";
import { requireUser } from "@/lib/auth";
import { getAudit } from "@/lib/data";

const TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

/** /api/files/<одит>/<път в папката на одита> — само за потребители с достъп до одита. */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const user = await requireUser();
  const [auditId, ...rest] = (await params).path;
  await getAudit(user, Number(auditId));

  const root = path.resolve(process.env.FILES_DIR ?? "./data/files", String(Number(auditId)));
  const file = path.resolve(root, ...rest);
  const type = TYPES[path.extname(file).toLowerCase()];
  if (!file.startsWith(root + path.sep) || !type) return new Response("Not found", { status: 404 });

  try {
    const body = await readFile(file);
    return new Response(body, { headers: { "Content-Type": type, "Cache-Control": "private, max-age=3600" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
