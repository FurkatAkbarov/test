# Koktal Mall OS

Веб-портал, ERP и ИИ-агенты для ТРЦ «Коктал» (Астана). Требования — [TZ.md](TZ.md), правила разработки — [CLAUDE.md](CLAUDE.md).

## Быстрый старт

1. Создайте проект на https://supabase.com (регион — ближайший, например Frankfurt).
2. **SQL Editor → New query**: вставьте `supabase/schema.sql` → Run. Затем так же `supabase/seed.sql` → Run.
   Последний запрос сида должен показать `16 / 10 / 10 / 3 / 4 / 5 / 4`.
3. **Project Settings → API**: скопируйте *Project URL* и *anon (publishable) key*.
4. Локально:
   ```bash
   cp .env.example .env.local   # вставьте URL и anon key
   npm install
   npm run dev
   ```
5. Откройте http://localhost:3000 — должна появиться зеленая плашка «Подключено: 16 помещений, 6 свободно».

### Первый администратор (понадобится на Этапе 3)
Authentication → Users → Add user (email + пароль). Затем в SQL Editor:
```sql
update public.profiles set role = 'admin' where email = 'ваш@email.kz';
```

## ИИ-агенты (OpenRouter)
1. Ключ: https://openrouter.ai/keys. По умолчанию используются **бесплатные модели** — баланс не нужен (лимиты бесплатных моделей: около 50 запросов в день, ответ 20–40 с).
   Важно: баланс аккаунта не должен быть отрицательным — иначе OpenRouter отклоняет и бесплатные запросы.
2. В `.env.local` (локально) или Vercel → Project → Settings → Environment Variables:
   - `OPENROUTER_API_KEY` — ключ OpenRouter;
   - `ADMIN_PASSWORD` — пароль на `/admin` (логин любой);
   - `OPENROUTER_MODEL` — необязательно; для платной модели, например `anthropic/claude-sonnet-5.5`.
3. Откройте `/admin` → «Штат ИИ-агентов». Без Supabase агенты работают с демо-данными;
   с Supabase нужен ещё `SUPABASE_SERVICE_ROLE_KEY` (только на сервере).
