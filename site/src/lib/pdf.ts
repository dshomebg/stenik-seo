import path from "node:path";

/** PDF версията на репорта: качва се с одита и стои до скрийншотите му. */
export const auditPdfPath = (auditId: number) =>
  path.resolve(process.env.FILES_DIR ?? "./data/files", String(auditId), "report.pdf");
