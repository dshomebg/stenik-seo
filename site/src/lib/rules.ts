/**
 * Клиентски раздел и етикет „Влияе на“ за всяка проверка.
 * Източникът на истина е docs/pravila.md (раздел 0а и колоната „Влияе на“); при промяна там се обновява и тук.
 */
export const SECTIONS = [
  { key: "ai", label: "AI видимост", question: "Препоръчва ли ме AI?" },
  { key: "tech", label: "Техническо SEO", question: "Виждат ли ме Google и AI ботовете?" },
  { key: "content", label: "Съдържание", question: "Отговарям ли на въпросите на купувача?" },
  { key: "trust", label: "Доверие и външно присъствие", question: "Защо да ми вярват?" },
] as const;

export type SectionKey = (typeof SECTIONS)[number]["key"];

/** Подзаглавия вътре в раздела, по началото на кода. */
export const GROUP_LABELS: Record<string, string> = {
  VIS: "Видимост в AI системите",
  MSR: "Измерване на ефекта",
  ACC: "Достъп и индексиране",
  TEC: "Техническо състояние",
  SCH: "Структурирани данни",
  STR: "Структура на страницата",
  CNT: "Съдържание, което може да се цитира",
  TRU: "Доверие",
  EXT: "Външно присъствие",
  ECM: "Онлайн магазин",
};

export const IMPACTS = ["Google", "AI", "и двете"] as const;
export type Impact = (typeof IMPACTS)[number];

const SECTION_BY_PREFIX: Record<string, SectionKey> = {
  VIS: "ai",
  MSR: "ai",
  ACC: "tech",
  TEC: "tech",
  SCH: "tech",
  ECM: "tech",
  STR: "content",
  CNT: "content",
  TRU: "trust",
  EXT: "trust",
};

/** Проверките за магазина се делят според това кой ги поправя. */
const SECTION_EXCEPTIONS: Record<string, SectionKey> = {
  "ECM-07": "content",
  "ECM-08": "content",
  "ECM-09": "content",
  "ECM-10": "trust",
  "ECM-11": "trust",
};

const ONLY_AI = new Set(["ACC-03", "ACC-04", "ACC-05", "CNT-03", "EXT-01", "EXT-02"]);
const ONLY_GOOGLE = new Set([
  "ACC-10", "ACC-12",
  "TEC-03", "TEC-05", "TEC-06", "TEC-07", "TEC-10", "TEC-11", "TEC-12",
  "STR-03", "STR-06",
  "CNT-09", "CNT-11",
  "SCH-05", "SCH-06", "SCH-08", "SCH-09",
  "ECM-01", "ECM-02", "ECM-03", "ECM-04", "ECM-06", "ECM-09", "ECM-12",
]);

export function sectionOf(ruleId: string): SectionKey | null {
  return SECTION_EXCEPTIONS[ruleId] ?? SECTION_BY_PREFIX[ruleId.split("-")[0]] ?? null;
}

export function sectionLabel(ruleId: string): string {
  const key = sectionOf(ruleId);
  return SECTIONS.find((s) => s.key === key)?.label ?? "—";
}

export function impactOf(ruleId: string): Impact | null {
  const section = sectionOf(ruleId);
  if (!section) return null;
  if (section === "ai" || ONLY_AI.has(ruleId)) return "AI";
  return ONLY_GOOGLE.has(ruleId) ? "Google" : "и двете";
}
