-- =====================================================================
-- Koktal Mall OS — схема базы данных (Supabase / PostgreSQL 15+)
-- Запуск: Supabase Dashboard → SQL Editor → вставить файл целиком → Run.
-- После схемы выполните supabase/seed.sql (демо-данные).
-- Скрипт идемпотентен для таблиц (IF NOT EXISTS), политики пересоздаются.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. profiles — пользователи системы (1:1 с auth.users)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text,
  role        text not null default 'tenant' check (role in ('admin', 'staff', 'tenant')),
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 2. units — помещения ТРЦ
-- ---------------------------------------------------------------------
create table if not exists public.units (
  id             uuid primary key default gen_random_uuid(),
  unit_number    text not null unique,                 -- номер лота, напр. "104"
  floor          smallint not null check (floor between 1 and 3),
  area_sqm       numeric(8,2) not null check (area_sqm > 0),
  base_rate      numeric(12,2) not null check (base_rate >= 0), -- ₸ за м² в месяц
  status         text not null default 'free' check (status in ('free', 'occupied', 'repair')),
  category_hint  text,                                 -- рекомендуемая концепция лота
  created_at     timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 3. tenants — арендаторы (контрагенты)
-- ---------------------------------------------------------------------
create table if not exists public.tenants (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid references public.profiles (id) on delete set null, -- логин арендатора
  brand_name     text not null,
  legal_name     text not null,                        -- ТОО / ИП
  bin_iin        char(12) not null unique check (bin_iin ~ '^[0-9]{12}$'),
  contact_phone  text,
  category       text not null check (category in ('Одежда', 'Фудкорт', 'Услуги', 'Супермаркет', 'Развлечения')),
  description    text,
  logo_url       text,
  opening_hours  text default '10:00–22:00',
  created_at     timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 4. contracts — договоры аренды
-- ---------------------------------------------------------------------
create table if not exists public.contracts (
  id               uuid primary key default gen_random_uuid(),
  unit_id          uuid not null references public.units (id) on delete restrict,
  tenant_id        uuid not null references public.tenants (id) on delete restrict,
  contract_number  text not null unique,
  start_date       date not null,
  end_date         date not null,
  monthly_rent     numeric(14,2) not null check (monthly_rent >= 0),
  penalty_rate     numeric(5,3) not null default 0.1,  -- пеня, % в день от суммы долга
  status           text not null default 'active' check (status in ('draft', 'active', 'terminated', 'expired')),
  created_at       timestamptz not null default now(),
  check (end_date > start_date)
);

-- одно помещение — не более одного действующего договора
create unique index if not exists contracts_one_active_per_unit
  on public.contracts (unit_id) where status = 'active';

-- ---------------------------------------------------------------------
-- 5. leads — заявки на аренду с сайта
-- ---------------------------------------------------------------------
create table if not exists public.leads (
  id                 uuid primary key default gen_random_uuid(),
  contact_name       text not null,
  phone              text not null,
  brand_name         text,
  business_type      text,
  desired_area       numeric(8,2),
  comment            text,
  status             text not null default 'new' check (status in ('new', 'in_progress', 'proposal_sent', 'won', 'lost')),
  ai_proposal_draft  text,
  created_at         timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 6. invoices — счета на оплату
-- ---------------------------------------------------------------------
create table if not exists public.invoices (
  id            uuid primary key default gen_random_uuid(),
  contract_id   uuid not null references public.contracts (id) on delete cascade,
  period_month  date not null,                         -- первое число месяца, напр. 2026-11-01
  amount        numeric(14,2) not null check (amount >= 0),
  description   text default 'Аренда + коммунальные услуги',
  due_date      date not null,
  status        text not null default 'pending' check (status in ('paid', 'pending', 'overdue')),
  paid_at       timestamptz,
  created_at    timestamptz not null default now(),
  unique (contract_id, period_month)
);

-- ---------------------------------------------------------------------
-- 7. staff — сотрудники УК
-- ---------------------------------------------------------------------
create table if not exists public.staff (
  id              uuid primary key default gen_random_uuid(),
  full_name       text not null,
  position        text not null,
  department      text not null check (department in ('Клининг', 'Эксплуатация', 'Охрана', 'Администрация')),
  shift_schedule  text,                                -- напр. "2/2, 08:00–20:00"
  phone           text,
  salary          numeric(12,2),                       -- ставка, ₸ в месяц
  status          text not null default 'active' check (status in ('active', 'vacation', 'sick', 'fired')),
  created_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 8. tickets — заявки клининга и АХЧ
-- ---------------------------------------------------------------------
create table if not exists public.tickets (
  id               uuid primary key default gen_random_uuid(),
  unit_id          uuid references public.units (id) on delete set null, -- null = общая зона
  created_by       uuid references public.profiles (id) on delete set null,
  location         text,                               -- для общих зон: "Санузел 2 этаж"
  category         text not null check (category in ('Клининг', 'Электрика', 'Сантехника', 'Охрана')),
  description      text not null,
  priority         text not null default 'medium' check (priority in ('low', 'medium', 'high', 'critical')),
  status           text not null default 'new' check (status in ('new', 'in_progress', 'done')),
  assigned_to      uuid references public.staff (id) on delete set null,
  photo_url        text,                               -- фото "до"
  photo_after_url  text,                               -- фото "после"
  created_at       timestamptz not null default now(),
  closed_at        timestamptz
);

-- ---------------------------------------------------------------------
-- 9. agent_messages — история диалогов с ИИ-агентами
-- ---------------------------------------------------------------------
create table if not exists public.agent_messages (
  id          uuid primary key default gen_random_uuid(),
  agent_type  text not null check (agent_type in ('broker', 'lawyer', 'accountant', 'facility', 'hr')),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  role        text not null check (role in ('user', 'assistant', 'tool')),
  content     text not null,
  created_at  timestamptz not null default now()
);

create index if not exists agent_messages_thread_idx
  on public.agent_messages (user_id, agent_type, created_at);
create index if not exists invoices_status_idx on public.invoices (status, due_date);
create index if not exists tickets_status_idx on public.tickets (status, priority);
create index if not exists leads_status_idx on public.leads (status, created_at desc);

-- =====================================================================
-- Представление для публичной карты: помещение + текущий арендатор.
-- Намеренно БЕЗ security_invoker: гость не имеет доступа к contracts
-- (там суммы аренды), а view отдает только безопасные колонки.
-- =====================================================================
drop view if exists public.unit_occupancy;
create view public.unit_occupancy as
select
  u.id, u.unit_number, u.floor, u.area_sqm, u.base_rate, u.status, u.category_hint,
  t.id          as tenant_id,
  t.brand_name,
  t.category    as tenant_category,
  t.logo_url
from public.units u
left join public.contracts c on c.unit_id = u.id and c.status = 'active'
left join public.tenants t   on t.id = c.tenant_id;

revoke all on public.unit_occupancy from anon, authenticated;
grant select on public.unit_occupancy to anon, authenticated;

-- =====================================================================
-- Авторизация: автосоздание профиля при регистрации + хелперы ролей
-- =====================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Роль текущего пользователя (security definer — обходит RLS profiles, без рекурсии)
create or replace function public.get_my_role()
returns text
language sql stable
security definer set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_mall_staff()   -- admin или staff
returns boolean
language sql stable
security definer set search_path = public
as $$
  select coalesce(public.get_my_role() in ('admin', 'staff'), false);
$$;

-- id арендатора, привязанного к текущему пользователю
create or replace function public.my_tenant_id()
returns uuid
language sql stable
security definer set search_path = public
as $$
  select id from public.tenants where user_id = auth.uid() limit 1;
$$;

-- =====================================================================
-- Row Level Security
-- Гость: читает каталог/карту, создает лиды.
-- Арендатор: свои договоры, счета, тикеты.
-- Staff/Admin: всё (разделение staff по отделам — Этап 3, в коде приложения).
-- =====================================================================
alter table public.profiles       enable row level security;
alter table public.units          enable row level security;
alter table public.tenants        enable row level security;
alter table public.contracts      enable row level security;
alter table public.leads          enable row level security;
alter table public.invoices       enable row level security;
alter table public.staff          enable row level security;
alter table public.tickets        enable row level security;
alter table public.agent_messages enable row level security;

-- profiles
drop policy if exists "profiles: self read" on public.profiles;
create policy "profiles: self read" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_mall_staff());
drop policy if exists "profiles: admin manage" on public.profiles;
create policy "profiles: admin manage" on public.profiles
  for all to authenticated using (public.get_my_role() = 'admin') with check (public.get_my_role() = 'admin');

-- units: публично читаются, правит УК
drop policy if exists "units: public read" on public.units;
create policy "units: public read" on public.units
  for select to anon, authenticated using (true);
drop policy if exists "units: staff write" on public.units;
create policy "units: staff write" on public.units
  for all to authenticated using (public.is_mall_staff()) with check (public.is_mall_staff());

-- tenants: публичный каталог, правит УК
drop policy if exists "tenants: public read" on public.tenants;
create policy "tenants: public read" on public.tenants
  for select to anon, authenticated using (true);
drop policy if exists "tenants: staff write" on public.tenants;
create policy "tenants: staff write" on public.tenants
  for all to authenticated using (public.is_mall_staff()) with check (public.is_mall_staff());
-- гость видит только витринные поля (без БИН/ИИН, телефона, user_id)
revoke select on public.tenants from anon;
grant select (id, brand_name, category, description, logo_url, opening_hours) on public.tenants to anon;

-- contracts: гостю закрыты (карта читает view unit_occupancy)
drop policy if exists "contracts: public read active" on public.contracts;
drop policy if exists "contracts: tenant read own" on public.contracts;
create policy "contracts: tenant read own" on public.contracts
  for select to authenticated using (tenant_id = public.my_tenant_id());
drop policy if exists "contracts: staff all" on public.contracts;
create policy "contracts: staff all" on public.contracts
  for all to authenticated using (public.is_mall_staff()) with check (public.is_mall_staff());

-- leads: гость только создает
drop policy if exists "leads: anyone insert" on public.leads;
create policy "leads: anyone insert" on public.leads
  for insert to anon, authenticated with check (status = 'new' and ai_proposal_draft is null);
drop policy if exists "leads: staff all" on public.leads;
create policy "leads: staff all" on public.leads
  for all to authenticated using (public.is_mall_staff()) with check (public.is_mall_staff());

-- invoices
drop policy if exists "invoices: tenant read own" on public.invoices;
create policy "invoices: tenant read own" on public.invoices
  for select to authenticated using (
    contract_id in (select id from public.contracts where tenant_id = public.my_tenant_id())
  );
drop policy if exists "invoices: staff all" on public.invoices;
create policy "invoices: staff all" on public.invoices
  for all to authenticated using (public.is_mall_staff()) with check (public.is_mall_staff());

-- staff: только УК
drop policy if exists "staff: staff all" on public.staff;
create policy "staff: staff all" on public.staff
  for all to authenticated using (public.is_mall_staff()) with check (public.is_mall_staff());

-- tickets: арендатор видит и создает свои
drop policy if exists "tickets: tenant read own" on public.tickets;
create policy "tickets: tenant read own" on public.tickets
  for select to authenticated using (created_by = auth.uid());
drop policy if exists "tickets: tenant insert" on public.tickets;
create policy "tickets: tenant insert" on public.tickets
  for insert to authenticated with check (created_by = auth.uid() and status = 'new');
drop policy if exists "tickets: staff all" on public.tickets;
create policy "tickets: staff all" on public.tickets
  for all to authenticated using (public.is_mall_staff()) with check (public.is_mall_staff());

-- agent_messages: каждый сотрудник видит свою историю, admin — всю
drop policy if exists "agent_messages: own" on public.agent_messages;
create policy "agent_messages: own" on public.agent_messages
  for all to authenticated
  using (public.is_mall_staff() and (user_id = auth.uid() or public.get_my_role() = 'admin'))
  with check (public.is_mall_staff() and user_id = auth.uid());
