// Генериран файл: npm run checks (източник docs/pravila.md). Не се редактира на ръка.
export const CHECKS: { id: string; title: string; priority: string }[] = [
  {
    "id": "VIS-01",
    "title": "Набор въпроси: поне 10 брандирани + 20 небрандирани, на български",
    "priority": "P1"
  },
  {
    "id": "VIS-02",
    "title": "Небрандираните покриват етапите: проучване, проблем, сравнение, „най-добър“, покупка",
    "priority": "P2"
  },
  {
    "id": "VIS-03",
    "title": "AI системи: ChatGPT, Google AI Overview, Google AI Mode (основни); Gemini, Perplexity (по избор)",
    "priority": "P1"
  },
  {
    "id": "VIS-04",
    "title": "Чист браузър без вход, език BG, локация BG; записва се дата и система",
    "priority": "P1"
  },
  {
    "id": "VIS-05",
    "title": "За всеки отговор: споменат ли е, препоръчан ли е, позиция, сантимент, конкуренти, цитирани URL-и, неточности",
    "priority": "P1"
  },
  {
    "id": "VIS-06",
    "title": "Visibility Score поотделно: брандирани / небрандирани / по система",
    "priority": "P1"
  },
  {
    "id": "VIS-07",
    "title": "Точност: грешни или стари данни за клиента (адрес, цени, асортимент, години)",
    "priority": "P1"
  },
  {
    "id": "VIS-08",
    "title": "Цитирани собствени URL-и: кои страници на клиента използва AI",
    "priority": "P2"
  },
  {
    "id": "VIS-09",
    "title": "Тестови или staging субдомейни сред цитатите",
    "priority": "P1"
  },
  {
    "id": "VIS-10",
    "title": "Източници по тип: свой / конкурент / общност / медия / ревю / каталог",
    "priority": "P2"
  },
  {
    "id": "VIS-11",
    "title": "Преизмерване със същите въпроси на 30 / 60 / 90 дни",
    "priority": "P1"
  },
  {
    "id": "ACC-01",
    "title": "robots.txt съществува и е валиден; проверка за домейн и всеки субдомейн",
    "priority": "P2"
  },
  {
    "id": "ACC-02",
    "title": "Търсещите AI ботове не са блокирани: OAI-SearchBot, Claude-SearchBot, PerplexityBot, Googlebot, Bingbot",
    "priority": "P1"
  },
  {
    "id": "ACC-03",
    "title": "Обучаващите ботове (GPTBot, ClaudeBot, Google-Extended) са отделно решение на клиента, само се отчитат",
    "priority": "P3"
  },
  {
    "id": "ACC-04",
    "title": "CDN / WAF / firewall не връща 403 на AI ботовете",
    "priority": "P1"
  },
  {
    "id": "ACC-05",
    "title": "Search generative AI control в GSC не е Exclude",
    "priority": "P1"
  },
  {
    "id": "ACC-06",
    "title": "Ключовите страници са индексирани",
    "priority": "P1"
  },
  {
    "id": "ACC-07",
    "title": "Няма неволен noindex / nosnippet / max-snippet:0",
    "priority": "P1"
  },
  {
    "id": "ACC-08",
    "title": "robots.txt и noindex не си противоречат",
    "priority": "P2"
  },
  {
    "id": "ACC-09",
    "title": "Staging / тестови субдомейни: noindex + пренасочване",
    "priority": "P1"
  },
  {
    "id": "ACC-10",
    "title": "Sitemap: съществува, посочен в robots.txt, без noindex, без 3xx/4xx, без чужди домейни",
    "priority": "P2"
  },
  {
    "id": "ACC-11",
    "title": "Важното съдържание е в HTML, не само след JavaScript (табове, акордеони, характеристики)",
    "priority": "P1"
  },
  {
    "id": "ACC-12",
    "title": "Title, H1, canonical и description еднакви с и без JavaScript",
    "priority": "P2"
  },
  {
    "id": "ACC-13",
    "title": "Дълбочина: ключовите страници са на до 3 клика от началната",
    "priority": "P2"
  },
  {
    "id": "TEC-01",
    "title": "HTTP статуси: без 5xx, без soft 404, без излишни 4xx",
    "priority": "P1"
  },
  {
    "id": "TEC-02",
    "title": "Пренасочвания: 301/308, без вериги и цикли, без meta refresh или JS пренасочване",
    "priority": "P2"
  },
  {
    "id": "TEC-03",
    "title": "Една версия на сайта: https + www или без www",
    "priority": "P2"
  },
  {
    "id": "TEC-04",
    "title": "Canonical: присъства, абсолютен, сочи към 200, без вериги и цикли, не към noindex",
    "priority": "P1"
  },
  {
    "id": "TEC-05",
    "title": "Счупени вътрешни линкове",
    "priority": "P2"
  },
  {
    "id": "TEC-06",
    "title": "Параметри в URL (сортиране, филтри, сесии, UTM) не създават индексирани дубликати",
    "priority": "P1"
  },
  {
    "id": "TEC-07",
    "title": "hreflang при многоезични магазини: валидни кодове, връщащи се връзки, x-default",
    "priority": "P2"
  },
  {
    "id": "TEC-08",
    "title": "<html lang=\"bg\"> на българските страници",
    "priority": "P2"
  },
  {
    "id": "TEC-09",
    "title": "Кодировка: без „маймуница“ (счупена кирилица) в текста и заглавията",
    "priority": "P1"
  },
  {
    "id": "TEC-10",
    "title": "Core Web Vitals (LCP, INP, CLS) на ключовите шаблони",
    "priority": "P2"
  },
  {
    "id": "TEC-11",
    "title": "Мобилна версия: viewport, същото съдържание като десктоп",
    "priority": "P2"
  },
  {
    "id": "TEC-12",
    "title": "Сигурност: HTTPS, без смесено съдържание",
    "priority": "P2"
  },
  {
    "id": "STR-01",
    "title": "Уникален Title; дължина се мери в пиксели (кирилицата е по-широка), не в знаци",
    "priority": "P1"
  },
  {
    "id": "STR-02",
    "title": "Един видим H1, който описва страницата (не скрит в логото)",
    "priority": "P1"
  },
  {
    "id": "STR-03",
    "title": "Meta description: уникален, различен от Title",
    "priority": "P2"
  },
  {
    "id": "STR-04",
    "title": "Йерархия на заглавията без пропуски",
    "priority": "P3"
  },
  {
    "id": "STR-05",
    "title": "Семантичен HTML: main, article, nav, таблици за спецификации",
    "priority": "P2"
  },
  {
    "id": "STR-06",
    "title": "Без дублирани H1 / Title между варианти на продукт",
    "priority": "P2"
  },
  {
    "id": "CNT-01",
    "title": "Страницата отговаря на реален въпрос от набора (VIS-01) или на търсена ключова дума",
    "priority": "P1"
  },
  {
    "id": "CNT-02",
    "title": "Отговорът е в първите 1–2 абзаца",
    "priority": "P1"
  },
  {
    "id": "CNT-03",
    "title": "Брандът и темата са назовани още в първото изречение",
    "priority": "P2"
  },
  {
    "id": "CNT-04",
    "title": "Подзаглавия като естествени въпроси, където пасва",
    "priority": "P3"
  },
  {
    "id": "CNT-05",
    "title": "Конкретика: числа, факти, размери, материали, срокове",
    "priority": "P2"
  },
  {
    "id": "CNT-06",
    "title": "Доказателство или източник до твърденията",
    "priority": "P2"
  },
  {
    "id": "CNT-07",
    "title": "Езикът на купувача, не вътрешен жаргон",
    "priority": "P3"
  },
  {
    "id": "CNT-08",
    "title": "Уникален текст, не копиран от производителя или от друга страница",
    "priority": "P1"
  },
  {
    "id": "CNT-09",
    "title": "Няма тънки страници спрямо средното за същия тип",
    "priority": "P2"
  },
  {
    "id": "CNT-10",
    "title": "Липсващо съдържание: търсени ключови думи и въпроси, при които губим и нямаме страница",
    "priority": "P1"
  },
  {
    "id": "CNT-11",
    "title": "Без масово генерирани почти еднакви страници (scaled content abuse)",
    "priority": "P1"
  },
  {
    "id": "CNT-12",
    "title": "Актуалност: дати на публикуване и обновяване, където са уместни",
    "priority": "P3"
  },
  {
    "id": "TRU-01",
    "title": "Страница „За нас“ с история, години, екип",
    "priority": "P2"
  },
  {
    "id": "TRU-02",
    "title": "Контакти: телефон, адрес, имейл, в текст, не само в картинка",
    "priority": "P1"
  },
  {
    "id": "TRU-03",
    "title": "Еднакво име, адрес и телефон навсякъде (сайт, schema, Google Business Profile)",
    "priority": "P2"
  },
  {
    "id": "TRU-04",
    "title": "Условия, политика за поверителност, връщане и доставка",
    "priority": "P2"
  },
  {
    "id": "TRU-05",
    "title": "Реални ревюта на сайта",
    "priority": "P2"
  },
  {
    "id": "TRU-06",
    "title": "Автор с биография при експертните статии",
    "priority": "P3"
  },
  {
    "id": "TRU-07",
    "title": "Сигнали в текст: сертификати, производство, гаранции",
    "priority": "P3"
  },
  {
    "id": "SCH-01",
    "title": "JSON-LD е валиден (парсва се)",
    "priority": "P1"
  },
  {
    "id": "SCH-02",
    "title": "Organization (с @id, logo, sameAs към официалните профили)",
    "priority": "P2"
  },
  {
    "id": "SCH-03",
    "title": "Product: name, image, offers (price, priceCurrency, availability), brand, GTIN където има",
    "priority": "P1"
  },
  {
    "id": "SCH-04",
    "title": "priceCurrency съвпада с видимата валута на цената",
    "priority": "P1"
  },
  {
    "id": "SCH-05",
    "title": "AggregateRating / Review само с реални, видими ревюта",
    "priority": "P1"
  },
  {
    "id": "SCH-06",
    "title": "BreadcrumbList на вътрешните страници",
    "priority": "P2"
  },
  {
    "id": "SCH-07",
    "title": "Schema съвпада с видимото съдържание (цена, наличност, дати)",
    "priority": "P1"
  },
  {
    "id": "SCH-08",
    "title": "Article / FAQPage само където отговаря на съдържанието",
    "priority": "P3"
  },
  {
    "id": "SCH-09",
    "title": "Rich Results Test без грешки за ключовите шаблони",
    "priority": "P2"
  },
  {
    "id": "ECM-01",
    "title": "Филтрите (layered navigation) не създават индексирани комбинации",
    "priority": "P1"
  },
  {
    "id": "ECM-02",
    "title": "Сортиране, брой на страница и режим на изглед са с canonical към основната категория",
    "priority": "P1"
  },
  {
    "id": "ECM-03",
    "title": "Вътрешното търсене (напр. /catalogsearch/) е noindex",
    "priority": "P1"
  },
  {
    "id": "ECM-04",
    "title": "Варианти на продукт (конфигурируеми): един canonical, без дублиран текст",
    "priority": "P2"
  },
  {
    "id": "ECM-05",
    "title": "Изчерпани продукти: остават достъпни с наличност в schema или се пренасочват; не връщат 404 масово",
    "priority": "P2"
  },
  {
    "id": "ECM-06",
    "title": "Пагинация: self-canonical, достъпна по линкове",
    "priority": "P2"
  },
  {
    "id": "ECM-07",
    "title": "Категориите имат уводен текст, който отговаря на въпроса за категорията",
    "priority": "P2"
  },
  {
    "id": "ECM-08",
    "title": "Продуктово описание: уникално, със спецификации в таблица",
    "priority": "P2"
  },
  {
    "id": "ECM-09",
    "title": "Изображения: alt с име на продукта, разумен размер, модерен формат",
    "priority": "P3"
  },
  {
    "id": "ECM-10",
    "title": "Google Merchant Center: фийдът е активен, без отхвърлени продукти",
    "priority": "P2"
  },
  {
    "id": "ECM-11",
    "title": "Google Business Profile, ако има физически магазин",
    "priority": "P2"
  },
  {
    "id": "ECM-12",
    "title": "URL-и от системата (?SID=, ___store=, /index.php/) не се индексират",
    "priority": "P1"
  },
  {
    "id": "EXT-01",
    "title": "Карта на източниците, които AI цитира в категорията (без собствения сайт и търсачките)",
    "priority": "P1"
  },
  {
    "id": "EXT-02",
    "title": "Действие за всеки източник: Get in / Optimize / Remove / Skip + отговорен екип",
    "priority": "P2"
  },
  {
    "id": "EXT-03",
    "title": "Български източници: ревю сайтове, сравнители на цени, форуми, медии, браншови асоциации",
    "priority": "P2"
  },
  {
    "id": "EXT-04",
    "title": "Еднакво описание на бранда в официалните профили",
    "priority": "P2"
  },
  {
    "id": "EXT-05",
    "title": "Без купени или неавтентични споменавания",
    "priority": "P1"
  },
  {
    "id": "MSR-01",
    "title": "GA4 отделя AI трафика (chatgpt.com, perplexity.ai, gemini и др.)",
    "priority": "P2"
  },
  {
    "id": "MSR-02",
    "title": "GSC: Generative AI performance report",
    "priority": "P2"
  },
  {
    "id": "MSR-03",
    "title": "Конверсии от AI трафика",
    "priority": "P3"
  }
];
