import path from "node:path";

export const REPORT_KINDS = [
  {
    key: "volumes",
    label: "Търсения на думите",
    help: "Копирай думите, пусни ги в Serpstat с база Google България и снимай таблицата с търсенията на месец.",
  },
  {
    key: "positions",
    label: "По какво излиза сайтът",
    help: "В Serpstat отвори домейна на клиента и снимай думите с позиция, търсения и адрес на страницата, подредени по търсения.",
  },
] as const;

export type ReportKind = (typeof REPORT_KINDS)[number]["key"];

export const MAX_FILE = 10 * 1024 * 1024;

export const IMAGE_TYPES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

/** Видът се познава по съдържанието, не по името на файла. */
export function imageExt(b: Uint8Array): string | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (b[0] === 0x89 && ascii(1, 4) === "PNG") return "png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  return null;
}

export const reportPath = (clientId: number, file: string) =>
  path.resolve(process.env.FILES_DIR ?? "./data/files", "spravki", String(clientId), path.basename(file));
