# Koktal Mall OS — правила проекта

Веб-портал + ERP + ИИ-агенты для ТРЦ «Коктал» (Астана). **Единый источник истины по требованиям — `TZ.md`.**
Работаем строго по этапам из `TZ.md`; не начинай следующий этап, пока текущий не проверен.

## Текущий статус
- [x] Этап 1 — фундамент: Next.js, shadcn/ui, схема и демо-данные Supabase
- [x] Этап 2 — публичный сайт и карта (проверить на реальной БД после подключения Supabase)
- [ ] Этап 3 — авторизация и `/admin`
- [x] Этап 4 — агенты Брокераж и Клининг (OpenRouter, бесплатные модели; сценарии проверены на демо-данных)
- [ ] Этап 5 — агенты Юрист, Бухгалтер, HR, экспорт документов
- [ ] Этап 6 — кабинет арендатора, деплой на Vercel

## Стек
Next.js 15 (App Router, `src/`), React 19, TypeScript strict, Tailwind CSS v4 (конфиг в `src/app/globals.css`, файла `tailwind.config` нет),
shadcn/ui (стиль new-york, компоненты в `src/components/ui`), lucide-react, Supabase (`@supabase/ssr`),
Vercel AI SDK v7 (`ai`, `@ai-sdk/react`) + OpenRouter (`@openrouter/ai-sdk-provider`), по умолчанию бесплатные модели (`nvidia/nemotron-3-ultra-550b-a55b:free` + запасные).

## Архитектура
```
src/app/                 маршруты: / (публичный), /stores, /map, /login, /admin/*, /admin/agents, /cabinet (арендатор)
src/components/ui/       shadcn-компоненты (генерируются, правим минимально)
src/components/          компоненты приложения по модулям: public/, admin/, agents/
src/lib/supabase/        client.ts (браузер), server.ts (RSC / Server Actions / Route Handlers)
src/lib/agents/          (Этап 4+) системные промпты и tools агентов
src/types/database.ts    типы таблиц — синхронизировать с supabase/schema.sql
supabase/schema.sql      DDL + RLS (идемпотентный)
supabase/seed.sql        демо-данные (очищает бизнес-таблицы и заливает заново)
```

## Правила разработки
- **Язык:** весь UI, тексты ошибок и комментарии — на русском. Валюта — тенге, формат через `formatKZT()` из `@/lib/utils`.
- **Данные по умолчанию читаем в Server Components**; мутации — через Server Actions (`"use server"`) с валидацией входа.
  Клиентские компоненты (`"use client"`) — только для интерактива.
- **Безопасность — через RLS, не через UI.** Любая новая таблица: `enable row level security` + политики в `schema.sql`.
  Роли проверяем функциями `get_my_role()`, `is_mall_staff()`, `my_tenant_id()`.
- `SUPABASE_SERVICE_ROLE_KEY` и `ANTHROPIC_API_KEY` — **только на сервере** (Route Handlers / Server Actions), никогда в `NEXT_PUBLIC_*` и клиентском коде.
- Гость (`anon`) видит у `tenants` только колонки из `PUBLIC_TENANT_COLUMNS` — на публичных страницах **никогда не делай `select("*")` по `tenants`** (будет `permission denied`). Для карты используй view `unit_occupancy`. `contracts` гостю закрыты.
- Изменил схему → обнови `supabase/schema.sql` (идемпотентно: `if not exists`, `drop policy if exists`), `src/types/database.ts` и при необходимости `seed.sql`.
- Новые shadcn-компоненты: `npx shadcn@latest add <name>` (на локальной машине). Не дублируй готовые компоненты.
- Статусы в БД — латиница (`free|occupied|repair`, `paid|pending|overdue`, `new|in_progress|done` ...), русские подписи — только в UI.
- Категории арендаторов и тикетов хранятся по-русски (как в ТЗ) и ограничены `check`-констрейнтами.
- ИИ-агенты (Этап 4+): каждый tool — узкая типизированная функция (zod-схема) с проверкой роли; агенты не пишут в БД без явного действия пользователя, кроме разрешенных в ТЗ операций (статус лида, создание тикета).
- Перед завершением задачи: `npm run lint` и `npm run build` без ошибок.

## Команды
```
npm run dev      # http://localhost:3000
npm run build    # прод-сборка + проверка типов
npm run lint
```

## Публичный сайт (Этап 2)
- Маршруты в группе `src/app/(public)/`: `/`, `/stores` (фильтры `?category=&floor=`), `/stores/[id]`, `/map` (`?floor=&unit=&free=1`), `/rent` (`?unit=`).
- Данные — только через `src/lib/data/public.ts` (`getUnits`, `getStores`, `getStore`). Без ключей Supabase они отдают демо-данные из `src/lib/data/demo.ts` и сайт показывает плашку «Демо-режим».
- Координаты лотов на схеме — `src/lib/floor-plan.ts` (сетка 12×5). Новый лот без координат попадёт в список «Не на схеме».
- Форма заявки: `components/public/lead-form.tsx` → Server Action `app/actions/leads.ts` (zod-схема `lib/lead-schema.ts`, honeypot). Лот пишется в `leads.comment`.
- Адрес, телефоны и акции — `src/lib/content.ts` (TODO: реальные контакты; акции позже — таблица `promotions`).

## ИИ-агенты (Этап 4)
- UI: `/admin/agents` (`components/agents/*`), API: `POST /api/agents/[agent]` — `streamText` + tools, до 8 шагов, `maxOutputTokens: 3000`, история обрезается до 40 сообщений.
- Агент = промпт в `lib/agents/prompts.ts` + набор tools в `lib/agents/tools.ts` + карточка в `lib/agents/config.ts` (`enabled`). Новый агент (Этап 5): добавить во все три места.
- Данные агентов — `lib/agents/repo.ts`: Supabase через service role (`lib/supabase/admin.ts`, обходит RLS — только сервер) или демо-хранилище в памяти, если Supabase не подключён.
- Модели: по умолчанию бесплатные — основная `nvidia/nemotron-3-ultra-550b-a55b:free`, запасные `baidu/ernie-5.5-flash-preview:free`, `google/gemma-4-31b-it:free` (OpenRouter `models` fallback, максимум 3). Не добавляй `openrouter/free` — он выбирает и крошечные модели. Бесплатные модели бывают перегружены (429) и медленнее (~20–40 с на ответ).
- Env: `OPENROUTER_API_KEY` (обязательно), `OPENROUTER_MODEL` и `OPENROUTER_FALLBACK_MODELS` (через запятую, необязательно), `ADMIN_PASSWORD` — Basic Auth на `/admin` и `/api/agents` (`src/middleware.ts`), временно до входа на Этапе 3. Без пароля в production раздел закрыт.
- История диалогов пока только в браузере; запись в `agent_messages` — после авторизации (нужен user_id).
- В облачном контейнере Claude Code Node не ходит через прокси сам: запускать с `NODE_USE_ENV_PROXY=1` (на Vercel/локально не нужно).
  Останавливать сервер: `pkill -f next-server` (иначе старый процесс держит порт и отвечает старой сборкой).

## Демо-данные (seed.sql)
2 этажа, 16 лотов (101–108, 201–208): 10 заняты, 6 свободны (104 — 42 м² под кофейню у входа, 106, 108, 204, 206, 208).
10 арендаторов и 10 активных договоров (КТ-2025/004 «Qadam» истекает 31.12.2026), 3 лида (кофейня 40 м², ювелирка, салон красоты),
4 счета (paid / pending / 2× overdue), 4 тикета, 5 сотрудников УК. Сценарная «сегодняшняя» дата — 28.11.2026.
