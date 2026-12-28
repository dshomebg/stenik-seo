# Формат на данните от одита

Всички агенти пишат в една папка на одит. По-късно тази папка се качва в stenikseo.com.

## Папка на одит

```
audits/<домейн>/<ГГГГ-ММ-ДД>/
  klient.md              входни данни (попълва се преди старта)
  dumi.json              ключовите думи с търсения и позиции (от Serpstat, прегледани)
  vaprosi.json           наборът въпроси (одобрен)
  crawl/                 сурови данни от обхождането
  ai/otgovori.jsonl      един ред = един отговор на AI система
  ai/screens/            скрийншоти на отговорите
  nahodki/<агент>.json   находките на всеки агент
  report.md              репортът за клиента
  report.pdf             същият репорт като PDF; ако го има, в сайта излиза бутон „Свали PDF“
```

Изводът е, че папката `audits/` не влиза в git, защото съдържа клиентски данни.

## klient.md

| Поле | Пример |
| --- | --- |
| Бранд и алтернативни имена | Габина; Gabina |
| Домейн(и) | gabinashop.com |
| Тип сайт | онлайн магазин / сайт на марка / услуги |
| Категория и продукти | дамски обувки и чанти от естествена кожа |
| Пазар и език | BG, bg |
| Основни конкуренти | 3–5 бранда |
| Ключови страници | начална, 2–3 категории, 2–3 продукта, 1 статия |
| Достъпи | GSC / GA4 / Merchant Center: да или не |
| Платформа | Magento 2 / друга |

## dumi.json

```json
{ "domain": "…", "date": "ГГГГ-ММ-ДД", "source": "Serpstat, Google България",
  "keywords": [
    { "text": "…", "requestedByClient": false, "volume": 100, "difficulty": 10, "position": 5, "url": "/…" } ] }
```

Липсващо число е `null` и значи „няма данни“, не нула.

## vaprosi.json

```json
{ "brand": "…", "date": "ГГГГ-ММ-ДД", "approved": false,
  "questions": [
    { "id": "Q01", "text": "…", "type": "branded | non-branded",
      "stage": "проучване | проблем | сравнение | най-добър | покупка", "source": "GSC | Suggest | PAA | ръчно" } ] }
```

## ai/otgovori.jsonl (един ред на отговор)

```json
{ "q": "Q01", "engine": "chatgpt | google-ai-overview | google-ai-mode | gemini | perplexity",
  "date": "ГГГГ-ММ-ДДTчч:мм", "web_search": true, "answer_text": "…",
  "mentioned": true, "recommended": false, "position": 3, "sentiment": "положителен | неутрален | отрицателен | смесен",
  "competitors": ["…"], "citations": [ { "url": "…", "domain": "…", "type": "свой | конкурент | общност | медия | ревю | каталог | друг" } ],
  "inaccuracies": ["…"], "screenshot": "ai/screens/Q01-chatgpt.png" }
```

## nahodki/<агент>.json

```json
{ "agent": "tehnicheski", "site": "…", "date": "ГГГГ-ММ-ДД",
  "findings": [
    { "id": "ACC-02", "status": "PASS | WARN | FAIL | N/A", "priority": "P1 | P2 | P3",
      "url": "…", "extracted": "какво намерихме", "expected": "какво трябва",
      "evidence": "файл или цитат", "problem": "на български, едно изречение",
      "fix": "на български, конкретно действие", "owner": "Dev | Content | SEO | Marketing | PR | Ръководство",
      "effort": "ниско | средно | високо" } ] }
```

| Правило | Защо |
| --- | --- |
| Всяко ID е от `docs/pravila.md` | един източник на истина |
| Всеки FAIL/WARN има `extracted`, `expected` и `evidence` | без доказателство няма находка |
| N/A с кратка причина в `problem` | вижда се какво не е проверено и защо |
| Клиентският раздел и етикетът „Влияе на“ не се записват: определят се от ID-то по `docs/pravila.md`, раздел 0а | няма как да се разминат между агентите |
| Текстовете за клиента са на български | репортът се сглобява от тях директно |
