// Демо-данные для работы сайта БЕЗ подключённого Supabase.
// Совпадают с supabase/seed.sql. Используются только если не заданы ключи в .env.local.
import type { PublicTenant, UnitOccupancy, UnitStatus, TenantCategory } from "@/types/database";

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
