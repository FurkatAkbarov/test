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
