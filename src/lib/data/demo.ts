// Демо-данные для работы сайта БЕЗ подключённого Supabase.
// Совпадают с supabase/seed.sql. Используются только если не заданы ключи в .env.local.
import type { Lead, PublicTenant, Staff, Ticket, TenantCategory, UnitOccupancy, UnitStatus } from "@/types/database";

type T = PublicTenant;
const t = (id: string, brand_name: string, category: TenantCategory, description: string, opening_hours = "10:00–22:00"): T => ({
  id, brand_name, category, description, logo_url: null, opening_hours,
});

export const DEMO_TENANTS: T[] = [
  t("demo-t1", "Береке Маркет", "Супермаркет", "Супермаркет у дома: свежая выпечка, мясо, фрукты, собственная кулинария.", "08:00–23:00"),
  t("demo-t2", "Шипагер", "Услуги", "Аптека: лекарства, витамины, товары для мам и малышей.", "08:00–22:00"),
  t("demo-t3", "Steppe Wear", "Одежда", "Повседневная мужская и женская одежда казахстанского бренда."),
  t("demo-t4", "Qadam", "Одежда", "Обувь, сумки и аксессуары из натуральной кожи."),
  t("demo-t5", "Байланыс Сервис", "Услуги", "Смартфоны, аксессуары, ремонт техники, SIM-карты."),
  t("demo-t6", "Балапан Парк", "Развлечения", "Детский игровой центр: лабиринт, батуты, праздники под ключ."),
  t("demo-t7", "Дастархан Фуд", "Фудкорт", "Национальная кухня: бешбармак, лагман, баурсаки, плов."),
  t("demo-t8", "Burger Nomad", "Фудкорт", "Бургеры из мраморной говядины, картофель фри, шейки."),
  t("demo-t9", "Urban Saryarka", "Одежда", "Молодежная уличная одежда и кроссовки."),
  t("demo-t10", "Таза Киім", "Услуги", "Химчистка, ремонт и подгонка одежды, прием за 15 минут.", "10:00–21:00"),
];

const u = (
  unit_number: string, floor: number, area_sqm: number, base_rate: number, status: UnitStatus,
  category_hint: string, tenantId?: string
): UnitOccupancy => {
  const tenant = DEMO_TENANTS.find((x) => x.id === tenantId);
  return {
    id: `demo-u${unit_number}`, unit_number, floor, area_sqm, base_rate, status, category_hint,
    tenant_id: tenant?.id ?? null, brand_name: tenant?.brand_name ?? null,
    tenant_category: tenant?.category ?? null, logo_url: null,
  };
};

export const DEMO_UNITS: UnitOccupancy[] = [
  u("101", 1, 620, 4500, "occupied", "Якорный арендатор: супермаркет", "demo-t1"),
  u("102", 1, 48, 11000, "occupied", "Аптека / услуги", "demo-t2"),
  u("103", 1, 135, 10000, "occupied", "Одежда", "demo-t3"),
  u("104", 1, 42, 12000, "free", "Кофейня / to-go у центрального входа"),
  u("105", 1, 96, 10000, "occupied", "Обувь и аксессуары", "demo-t4"),
  u("106", 1, 65, 10500, "free", "Одежда / косметика"),
  u("107", 1, 30, 12000, "occupied", "Салон связи", "demo-t5"),
  u("108", 1, 28, 12500, "free", "Островной формат: ювелирка, аксессуары"),
  u("201", 2, 450, 3500, "occupied", "Детский развлекательный центр", "demo-t6"),
  u("202", 2, 85, 9000, "occupied", "Фудкорт: национальная кухня", "demo-t7"),
  u("203", 2, 60, 9000, "occupied", "Фудкорт: фастфуд", "demo-t8"),
  u("204", 2, 35, 9500, "free", "Фудкорт: десерты / напитки"),
  u("205", 2, 160, 8000, "occupied", "Одежда", "demo-t9"),
  u("206", 2, 80, 8000, "free", "Услуги / образование / салон красоты"),
  u("207", 2, 40, 8500, "occupied", "Бытовые услуги", "demo-t10"),
  u("208", 2, 120, 7500, "free", "Спорт / товары для дома"),
];

// ---------- Данные для ИИ-агентов (внутренние таблицы) ----------

export const DEMO_LEADS: Lead[] = [
  { id: "demo-l1", contact_name: "Айгерим Жумабаева", phone: "+7 701 222 33 44", brand_name: "Kofe Dala", business_type: "Кофейня", desired_area: 40, comment: "Ищем точку у входа, нужна вода и вытяжка. Открытие в феврале.", status: "new", ai_proposal_draft: null, created_at: "2026-11-27T11:20:00+05:00" },
  { id: "demo-l2", contact_name: "Ерлан Касымов", phone: "+7 707 333 44 55", brand_name: "ИП Касымов «Silver Tau»", business_type: "Ювелирные изделия", desired_area: 25, comment: "Островной формат на первом этаже.", status: "new", ai_proposal_draft: null, created_at: "2026-11-26T16:05:00+05:00" },
  { id: "demo-l3", contact_name: "Динара Омарова", phone: "+7 705 444 55 66", brand_name: "Beauty Lab Astana", business_type: "Салон красоты / ногтевой сервис", desired_area: 75, comment: "Нужна возможность подвести воду к 4 рабочим местам.", status: "in_progress", ai_proposal_draft: null, created_at: "2026-11-20T10:40:00+05:00" },
];

const st = (id: string, full_name: string, position: string, department: Staff["department"], shift_schedule: string, phone: string, salary: number): Staff => ({
  id, full_name, position, department, shift_schedule, phone, salary, status: "active", created_at: "2026-01-10T09:00:00+05:00",
});

export const DEMO_STAFF: Staff[] = [
  st("demo-s1", "Касенова Сауле Маратовна", "Супервайзер клининга", "Клининг", "5/2, 08:00–17:00", "+7 701 600 00 01", 350000),
  st("demo-s2", "Ибраева Гульнар Ериковна", "Оператор уборки", "Клининг", "2/2, 08:00–20:00", "+7 702 600 00 02", 220000),
  st("demo-s3", "Омаров Бауыржан Канатович", "Электрик", "Эксплуатация", "2/2, 08:00–20:00", "+7 705 600 00 03", 320000),
  st("demo-s4", "Сеитов Даурен Аскарович", "Сантехник", "Эксплуатация", "5/2, 09:00–18:00", "+7 707 600 00 04", 300000),
  st("demo-s5", "Жаксыбеков Нурлан Серикович", "Начальник охраны", "Охрана", "сутки/двое, 08:00–08:00", "+7 708 600 00 05", 380000),
];

const tk = (id: string, unit_number: string | null, location: string | null, category: Ticket["category"], description: string, priority: Ticket["priority"], status: Ticket["status"], assigned_to: string | null, created_at: string, closed_at: string | null = null): Ticket => ({
  id, unit_id: unit_number ? `demo-u${unit_number}` : null, created_by: null, location, category, description, priority, status, assigned_to, photo_url: null, photo_after_url: null, created_at, closed_at,
});

export const DEMO_TICKETS: Ticket[] = [
  tk("demo-k1", null, "Фудкорт, 2 этаж, зона столов у 202", "Клининг", "Разлит напиток, липкий пол в проходе — риск падения посетителей.", "high", "new", "demo-s2", "2026-11-28T13:10:00+05:00"),
  tk("demo-k2", "105", null, "Электрика", "Мигают 3 светильника над витриной, один не горит.", "medium", "in_progress", "demo-s3", "2026-11-27T18:30:00+05:00"),
  tk("demo-k3", null, "Санузел, 2 этаж (женский)", "Сантехника", "Подтекает смеситель, лужа под раковиной.", "medium", "done", "demo-s4", "2026-11-26T10:15:00+05:00", "2026-11-26T12:40:00+05:00"),
  tk("demo-k4", "207", null, "Охрана", "Ночью дважды срабатывала сигнализация в помещении, арендатор просит проверить датчик.", "high", "new", null, "2026-11-28T09:05:00+05:00"),
];
