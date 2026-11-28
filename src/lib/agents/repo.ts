import "server-only";

import { DEMO_LEADS, DEMO_STAFF, DEMO_TICKETS, DEMO_UNITS } from "@/lib/data/demo";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import type { Lead, LeadStatus, Staff, StaffDepartment, Ticket, TicketCategory, TicketPriority, TicketStatus, UnitOccupancy } from "@/types/database";

/**
 * Доступ к данным для ИИ-агентов.
 * - Supabase + SUPABASE_SERVICE_ROLE_KEY → реальная БД.
 * - Supabase не подключён → демо-данные в памяти процесса (изменения живут до перезапуска сервера).
 */

export type DataMode = "supabase" | "demo";

// Демо-хранилище: копия, чтобы правки агентов не портили исходные константы
const g = globalThis as unknown as { __koktalDemo?: { leads: Lead[]; tickets: Ticket[]; staff: Staff[] } };
const demo = (g.__koktalDemo ??= {
  leads: structuredClone(DEMO_LEADS),
  tickets: structuredClone(DEMO_TICKETS),
  staff: structuredClone(DEMO_STAFF),
});

export function dataMode(): DataMode {
  return isSupabaseConfigured() ? "supabase" : "demo";
}

function db() {
  const client = createAdminClient();
  if (!client) {
    throw new Error("Для работы агентов с базой задайте SUPABASE_SERVICE_ROLE_KEY в переменных окружения сервера.");
  }
  return client;
}

const num = <T extends { area_sqm: number; base_rate: number }>(u: T) => ({ ...u, area_sqm: Number(u.area_sqm), base_rate: Number(u.base_rate) });

// ---------------- Помещения ----------------
export async function listUnits(filter: { status?: "free" | "occupied" | "repair"; floor?: number; minArea?: number; maxArea?: number }): Promise<UnitOccupancy[]> {
  let units: UnitOccupancy[];
  if (dataMode() === "demo") {
    units = DEMO_UNITS;
  } else {
    const { data, error } = await db().from("unit_occupancy").select("*").order("unit_number");
    if (error) throw new Error(error.message);
    units = (data ?? []).map(num);
  }
  return units.filter(
    (u) =>
      (!filter.status || u.status === filter.status) &&
      (!filter.floor || u.floor === filter.floor) &&
      (filter.minArea == null || u.area_sqm >= filter.minArea) &&
      (filter.maxArea == null || u.area_sqm <= filter.maxArea)
  );
}

// ---------------- Лиды ----------------
export async function listLeads(filter: { status?: LeadStatus; limit?: number }): Promise<Lead[]> {
  const limit = filter.limit ?? 10;
  if (dataMode() === "demo") {
    return demo.leads
      .filter((l) => !filter.status || l.status === filter.status)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, limit);
  }
  let q = db().from("leads").select("*").order("created_at", { ascending: false }).limit(limit);
  if (filter.status) q = q.eq("status", filter.status);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function updateLead(id: string, patch: { status?: LeadStatus; ai_proposal_draft?: string }): Promise<Lead> {
  if (dataMode() === "demo") {
    const lead = demo.leads.find((l) => l.id === id);
    if (!lead) throw new Error(`Заявка ${id} не найдена`);
    Object.assign(lead, patch);
    return lead;
  }
  const { data, error } = await db().from("leads").update(patch).eq("id", id).select().single();
  if (error) throw new Error(error.message);
  return data;
}

// ---------------- Персонал ----------------
export async function listStaff(filter: { department?: StaffDepartment }): Promise<Staff[]> {
  if (dataMode() === "demo") {
    return demo.staff.filter((s) => s.status !== "fired" && (!filter.department || s.department === filter.department));
  }
  let q = db().from("staff").select("*").neq("status", "fired").order("department");
  if (filter.department) q = q.eq("department", filter.department);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return data ?? [];
}

// ---------------- Тикеты ----------------
export async function listTickets(filter: { status?: TicketStatus; category?: TicketCategory; openOnly?: boolean }): Promise<Ticket[]> {
  let tickets: Ticket[];
  if (dataMode() === "demo") {
    tickets = [...demo.tickets];
  } else {
    const { data, error } = await db().from("tickets").select("*").order("created_at", { ascending: false }).limit(100);
    if (error) throw new Error(error.message);
    tickets = data ?? [];
  }
  return tickets
    .filter(
      (t) =>
        (!filter.status || t.status === filter.status) &&
        (!filter.category || t.category === filter.category) &&
        (!filter.openOnly || t.status !== "done")
    )
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export type NewTicket = {
  category: TicketCategory;
  description: string;
  priority: TicketPriority;
  unit_number?: string;
  location?: string;
  assigned_to?: string;
};

export async function createTicket(input: NewTicket): Promise<Ticket> {
  const unit = input.unit_number ? (await listUnits({})).find((u) => u.unit_number === input.unit_number) : undefined;
  if (input.unit_number && !unit) throw new Error(`Помещение ${input.unit_number} не найдено`);
  const row = {
    category: input.category,
    description: input.description,
    priority: input.priority,
    unit_id: unit?.id ?? null,
    location: input.location ?? null,
    assigned_to: input.assigned_to ?? null,
    status: "new" as const,
  };
  if (dataMode() === "demo") {
    const ticket: Ticket = { id: `demo-k${demo.tickets.length + 1}-${Date.now() % 10000}`, created_by: null, photo_url: null, photo_after_url: null, created_at: new Date().toISOString(), closed_at: null, ...row };
    demo.tickets.push(ticket);
    return ticket;
  }
  const { data, error } = await db().from("tickets").insert(row).select().single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateTicket(id: string, patch: { status?: TicketStatus; assigned_to?: string; priority?: TicketPriority }): Promise<Ticket> {
  const full = { ...patch, ...(patch.status === "done" ? { closed_at: new Date().toISOString() } : {}) };
  if (dataMode() === "demo") {
    const t = demo.tickets.find((x) => x.id === id);
    if (!t) throw new Error(`Тикет ${id} не найден`);
    Object.assign(t, full);
    return t;
  }
  const { data, error } = await db().from("tickets").update(full).eq("id", id).select().single();
  if (error) throw new Error(error.message);
  return data;
}
