import writeXlsxFile from "write-excel-file/node";
import { requireUser } from "@/lib/auth";
import { ENGINE_LABELS, getAudit } from "@/lib/data";
import { impactOf, sectionLabel } from "@/lib/rules";

type Cell = { value: string | number | null; fontWeight?: "bold" } | null;

const head = (labels: string[]): Cell[] => labels.map((l) => ({ value: l, fontWeight: "bold" }));
const cell = (v: string | number | boolean | null | undefined): Cell => ({
  value: typeof v === "boolean" ? (v ? "да" : "не") : (v ?? null),
});

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const d = await getAudit(user, Number(id));

  const summary: Cell[][] = [
    head(["Показател", "Стойност"]),
    [cell("Клиент"), cell(d.client.name)],
    [cell("Домейн"), cell(d.client.domain)],
    [cell("Дата на одита"), cell(d.audit.date)],
    [cell("Видимост при общите въпроси, %"), cell(d.stats.visibilityNonBranded)],
    [cell("Видимост общо, %"), cell(d.stats.visibilityAll)],
    [cell("FAIL"), cell(d.stats.statusCounts.FAIL)],
    [cell("WARN"), cell(d.stats.statusCounts.WARN)],
    [cell("PASS"), cell(d.stats.statusCounts.PASS)],
    [cell("N/A"), cell(d.stats.statusCounts["N/A"])],
    [null, null],
    head(["AI система", "Отговори", "Споменат", "Препоръчан", "Видимост %", "Общи въпроси %", "С марката %"]),
    ...d.stats.byEngine.map((e) => [
      cell(e.label),
      cell(e.total),
      cell(e.mentioned),
      cell(e.recommended),
      cell(e.visibility),
      cell(e.visibilityNonBranded),
      cell(e.visibilityBranded),
    ]),
    [null, null],
    head(["Раздел", "FAIL", "WARN", "PASS", "N/A"]),
    ...d.stats.sections.map((s) => [cell(s.label), cell(s.FAIL), cell(s.WARN), cell(s.PASS), cell(s["N/A"])]),
  ];

  const findings: Cell[][] = [
    head(["Правило", "Раздел", "Влияе на", "Агент", "Статус", "Приоритет", "Адрес", "Проблем", "Какво да се направи", "Отговорник", "Усилие", "Намерено", "Очаквано"]),
    ...d.findings.map((f) => [
      cell(f.ruleId),
      cell(sectionLabel(f.ruleId)),
      cell(impactOf(f.ruleId)),
      cell(f.agent),
      cell(f.status),
      cell(f.priority),
      cell(f.url),
      cell(f.problem),
      cell(f.fix),
      cell(f.owner),
      cell(f.effort),
      cell(f.extracted),
      cell(f.expected),
    ]),
  ];

  const qText = new Map(d.questions.map((q) => [q.code, q.text]));
  const answers: Cell[][] = [
    head(["Въпрос", "Текст на въпроса", "AI система", "Споменат", "Препоръчан", "Позиция", "Тон", "Конкуренти", "Отговор"]),
    ...d.answers.map((a) => [
      cell(a.qCode),
      cell(qText.get(a.qCode)),
      cell(ENGINE_LABELS[a.engine] ?? a.engine),
      cell(a.mentioned),
      cell(a.recommended),
      cell(a.position),
      cell(a.sentiment),
      cell(a.competitors.join(", ")),
      cell(a.answerText),
    ]),
  ];

  const ansById = new Map(d.answers.map((a) => [a.id, a]));
  const cits: Cell[][] = [
    head(["Въпрос", "AI система", "Домейн", "Вид", "Адрес"]),
    ...d.citations.map((c) => {
      const a = ansById.get(c.answerId);
      return [cell(a?.qCode), cell(a ? (ENGINE_LABELS[a.engine] ?? a.engine) : ""), cell(c.domain), cell(c.type), cell(c.url)];
    }),
  ];

  const w = (n: number[]) => n.map((width) => ({ width }));
  const buffer = await writeXlsxFile([
    { sheet: "Обобщение", data: summary, columns: w([34, 22, 12, 12, 12, 16, 14]), stickyRowsCount: 1 },
    { sheet: "Находки", data: findings, columns: w([10, 28, 11, 14, 8, 9, 40, 60, 60, 14, 10, 50, 50]), stickyRowsCount: 1 },
    { sheet: "AI отговори", data: answers, columns: w([8, 40, 18, 10, 11, 9, 12, 30, 80]), stickyRowsCount: 1 },
    { sheet: "Цитати", data: cits, columns: w([8, 18, 28, 12, 70]), stickyRowsCount: 1 },
  ] as never).toBuffer();

  const name = `odit-${d.client.domain}-${d.audit.date}.xlsx`;
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
