export const normalizeKeyword = (s: string) => s.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();

type Row = { volume: number | null; position: number | null };

/** Какво да се направи с думата. Без справка не се гадае. */
export function advice(k: Row, hasPositions: boolean): string {
  if (k.position !== null) {
    if (k.position <= 3) return "Пази се";
    if (k.position <= 20) return "Подобри страницата";
    return "Далеч в Google: преработи страницата";
  }
  if (!hasPositions) return "Чака справка за позициите";
  if (k.volume === null) return "Няма данни за търсенията";
  return "Не е в справката за позициите: провери дали има страница";
}
