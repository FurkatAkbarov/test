import "server-only";
import { cache } from "react";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { PUBLIC_TENANT_COLUMNS, type PublicTenant, type UnitOccupancy } from "@/types/database";
import { DEMO_TENANTS, DEMO_UNITS } from "./demo";

/** Магазин для каталога: витринные поля арендатора + его помещение(я). */
export type Store = PublicTenant & { floors: number[]; units: string[] };

export type DataResult<T> = { data: T; demo: boolean; error: string | null };

/** Все помещения с текущим арендатором (view unit_occupancy). */
export const getUnits = cache(async (): Promise<DataResult<UnitOccupancy[]>> => {
  if (!isSupabaseConfigured()) return { data: DEMO_UNITS, demo: true, error: null };
  const supabase = await createClient();
  const { data, error } = await supabase.from("unit_occupancy").select("*").order("unit_number");
  if (error) {
    console.error("getUnits:", error.message);
    return { data: [], demo: false, error: "Не удалось загрузить план этажей" };
  }
  return {
    data: (data ?? []).map((u) => ({ ...u, area_sqm: Number(u.area_sqm), base_rate: Number(u.base_rate) })),
    demo: false,
    error: null,
  };
});

/** Каталог магазинов: только арендаторы с действующим договором. */
export const getStores = cache(async (): Promise<DataResult<Store[]>> => {
  const units = await getUnits();
  let tenants: PublicTenant[] = DEMO_TENANTS;
  if (!units.demo) {
    const supabase = await createClient();
    const { data, error } = await supabase.from("tenants").select(PUBLIC_TENANT_COLUMNS).order("brand_name");
    if (error) {
      console.error("getStores:", error.message);
      return { data: [], demo: false, error: "Не удалось загрузить каталог магазинов" };
    }
    tenants = (data ?? []) as PublicTenant[];
  }

  const stores: Store[] = [];
  for (const tenant of tenants) {
    const own = units.data.filter((u) => u.tenant_id === tenant.id);
    if (own.length === 0) continue; // нет действующего договора — не показываем
    stores.push({
      ...tenant,
      floors: [...new Set(own.map((u) => u.floor))].sort(),
      units: own.map((u) => u.unit_number),
    });
  }
  stores.sort((a, b) => a.brand_name.localeCompare(b.brand_name, "ru"));
  return { data: stores, demo: units.demo, error: units.error };
});

export async function getStore(id: string) {
  const stores = await getStores();
  return { ...stores, data: stores.data.find((s) => s.id === id) ?? null };
}
