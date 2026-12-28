import { readFile } from "node:fs/promises";
import { requireUser } from "@/lib/auth";
import { getAudit } from "@/lib/data";
import { auditPdfPath } from "@/lib/pdf";

/** Само за потребители с достъп до одита — същото правило като при Excel. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const { audit, client } = await getAudit(user, Number(id));

  try {
    const body = await readFile(auditPdfPath(audit.id));
    return new Response(body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="odit-${client.domain}-${audit.date}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
