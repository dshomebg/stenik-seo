# stenikseo.com

Админ панел и клиентски портал за одитите. Next.js 16 + Postgres 18 + Drizzle + Better Auth; дизайн от шаблона admina (Bootstrap 5 + ApexCharts).

| Какво | Версия | Поддръжка до |
| --- | --- | --- |
| Node | 26 LTS | 04.2029 |
| Next.js / React | 16.5.1 / 19.3.1 | активна линия |
| Postgres | 18 | 11.2030 |

Изводът е, че всички части са на поддържани версии към 10.12.2026; проверка при всяко обновяване.

## Локално

```
cp .env.example .env          # попълни паролите
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d db
npm install
npm run db:migrate
npm run import -- ../audits/<домейн>/<ГГГГ-ММ-ДД>
npm run user:add -- --email a@b.bg --name "Име" --role admin
npm run dev                   # http://localhost:3400
```

## Команди

| Команда | Какво прави |
| --- | --- |
| `npm run import -- <папка>` | качва одит, винаги като чернова; публикува се от admin с бутона „Одобри и публикувай“; повторно качване го връща в чернова |
| `npm run user:add -- --role client --domain <домейн> ...` | профил за клиент; вижда само публикуваните одити на своя домейн |
| `npm run keywords -- <файл.json>` | записва числата, прочетени от скрийншотите в „Ключови думи“ |
| `npm run checks` | обновява списъка с проверки в сайта след промяна в `docs/pravila.md` |
| `npm run db:generate` | нова миграция след промяна в `src/db/schema.ts` |

## Сървър (157.90.129.12, Hestia)

- Приложението слуша само на `127.0.0.1:3400`; Hestia nginx го препраща към stenikseo.com.
- Качване: `.\deploy.ps1` от главната папка (`-Check` само проверява, `-Rollback` връща предишната версия). Качва последния комит, прави копие на базата в `backups/`, пуска миграциите и при неуспех сам връща старата версия. Връщането не връща базата.
- `docker compose up -d --build app` пуска базата и приложението; данните са в томовете `db` и `files`.
- Инструменти на сървъра: `docker compose --profile tools run --rm tools npm run db:migrate` (а също `import`, `user:add`; папките за качване се слагат в `./imports`).

## Достъп

| Роля | Вижда |
| --- | --- |
| admin | всички клиенти и одити, включително черновите |
| client | само публикуваните одити на своя клиент |

Изводът е, че няма публична регистрация: профилите се създават само с `user:add`.
