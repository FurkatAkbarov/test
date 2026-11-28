import "server-only";

import { tool } from "ai";
import { z } from "zod";

import * as repo from "./repo";
import type { Staff, Ticket, UnitOccupancy } from "@/types/database";

// Компактные представления для модели — меньше токенов, только нужные поля
const unitView = (u: UnitOccupancy) => ({
  unit_number: u.unit_number,
  floor: u.floor,
  area_sqm: u.area_sqm,
  rate_per_sqm: u.base_rate,
  monthly_rent: Math.round(u.area_sqm * u.base_rate),
  status: u.status,
  recommended_format: u.category_hint,
  tenant: u.brand_name,
});

const staffView = (s: Staff) => ({ id: s.id, full_name: s.full_name, position: s.position, department: s.department, shift: s.shift_schedule, phone: s.phone, status: s.status });

async function ticketView(tickets: Ticket[]) {
  const [units, staff] = await Promise.all([repo.listUnits({}), repo.listStaff({})]);
  return tickets.map((t) => ({
    id: t.id,
    category: t.category,
    priority: t.priority,
    status: t.status,
    where: t.unit_id ? `Лот ${units.find((u) => u.id === t.unit_id)?.unit_number ?? "?"}` : t.location,
    description: t.description,
    assigned_to: t.assigned_to ? staff.find((s) => s.id === t.assigned_to)?.full_name ?? t.assigned_to : null,
    created_at: t.created_at,
    closed_at: t.closed_at,
  }));
}

/** Обёртка: ошибки инструментов возвращаем модели текстом, а не роняем чат */
function safe<I, O>(fn: (input: I) => Promise<O>) {
  return async (input: I) => {
    try {
      return await fn(input);
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  };
}

const leadStatus = z.enum(["new", "in_progress", "proposal_sent", "won", "lost"]);
const ticketCategory = z.enum(["Клининг", "Электрика", "Сантехника", "Охрана"]);
const ticketPriority = z.enum(["low", "medium", "high", "critical"]);
const department = z.enum(["Клининг", "Эксплуатация", "Охрана", "Администрация"]);

const listUnits = tool({
  description: "Список помещений ТРЦ с площадью, ставкой за м², месячной арендой, статусом и рекомендуемым форматом. Для подбора площадей используй status='free'.",
  inputSchema: z.object({
    status: z.enum(["free", "occupied", "repair"]).optional().describe("Фильтр по статусу"),
    floor: z.number().int().min(1).max(3).optional(),
    min_area: z.number().optional().describe("Минимальная площадь, м²"),
    max_area: z.number().optional().describe("Максимальная площадь, м²"),
  }),
  execute: safe(async ({ status, floor, min_area, max_area }) => {
    const units = await repo.listUnits({ status, floor, minArea: min_area, maxArea: max_area });
    return { count: units.length, units: units.map(unitView) };
  }),
});

const listStaff = tool({
  description: "Сотрудники УК: ФИО, должность, отдел, график смен, телефон. Нужен для назначения ответственных.",
  inputSchema: z.object({ department: department.optional() }),
  execute: safe(async ({ department }) => ({ staff: (await repo.listStaff({ department })).map(staffView) })),
});

export const AGENT_TOOLS = {
  broker: {
    list_units: listUnits,
    list_leads: tool({
      description: "Заявки на аренду с сайта, новые сверху. Без фильтра — последние заявки любого статуса.",
      inputSchema: z.object({
        status: leadStatus.optional(),
        limit: z.number().int().min(1).max(50).optional().describe("Сколько заявок вернуть, по умолчанию 10"),
      }),
      execute: safe(async ({ status, limit }) => {
        const leads = await repo.listLeads({ status, limit });
        return {
          count: leads.length,
          leads: leads.map((l) => ({
            id: l.id, contact_name: l.contact_name, phone: l.phone, brand: l.brand_name, business_type: l.business_type,
            desired_area: l.desired_area, comment: l.comment, status: l.status, has_proposal_draft: !!l.ai_proposal_draft, created_at: l.created_at,
          })),
        };
      }),
    }),
    update_lead: tool({
      description: "Обновить заявку: статус и/или сохранить черновик КП. Вызывай только после подтверждения пользователя.",
      inputSchema: z.object({
        lead_id: z.string().describe("id заявки из list_leads"),
        status: leadStatus.optional(),
        proposal_draft: z.string().max(5000).optional().describe("Текст КП для сохранения в заявку"),
      }),
      execute: safe(async ({ lead_id, status, proposal_draft }) => {
        const lead = await repo.updateLead(lead_id, { status, ai_proposal_draft: proposal_draft });
        return { ok: true, lead_id: lead.id, status: lead.status, proposal_saved: !!lead.ai_proposal_draft };
      }),
    }),
  },
  facility: {
    list_tickets: tool({
      description: "Заявки эксплуатации и клининга (тикеты), новые сверху.",
      inputSchema: z.object({
        open_only: z.boolean().optional().describe("Только невыполненные (new + in_progress)"),
        status: z.enum(["new", "in_progress", "done"]).optional(),
        category: ticketCategory.optional(),
      }),
      execute: safe(async ({ open_only, status, category }) => {
        const tickets = await repo.listTickets({ openOnly: open_only, status, category });
        return { count: tickets.length, tickets: await ticketView(tickets) };
      }),
    }),
    create_ticket: tool({
      description: "Создать тикет по жалобе или заявке. Для помещения — unit_number, для общей зоны — location.",
      inputSchema: z.object({
        category: ticketCategory,
        priority: ticketPriority,
        description: z.string().min(5).max(1000).describe("Суть проблемы своими словами, кратко и конкретно"),
        unit_number: z.string().optional().describe("Номер лота, например '105'"),
        location: z.string().optional().describe("Общая зона, например 'Санузел мужской, 1 этаж'"),
        assigned_to: z.string().optional().describe("id сотрудника из list_staff"),
      }),
      execute: safe(async (input) => {
        const t = await repo.createTicket(input);
        return { ok: true, ticket: (await ticketView([t]))[0] };
      }),
    }),
    update_ticket: tool({
      description: "Назначить ответственного, сменить статус или приоритет тикета.",
      inputSchema: z.object({
        ticket_id: z.string(),
        assigned_to: z.string().optional().describe("id сотрудника из list_staff"),
        status: z.enum(["new", "in_progress", "done"]).optional(),
        priority: ticketPriority.optional(),
      }),
      execute: safe(async ({ ticket_id, ...patch }) => {
        const t = await repo.updateTicket(ticket_id, patch);
        return { ok: true, ticket: (await ticketView([t]))[0] };
      }),
    }),
    list_staff: listStaff,
    list_units: listUnits,
  },
};

export type ImplementedAgent = keyof typeof AGENT_TOOLS;
export const isImplementedAgent = (id: string): id is ImplementedAgent => id in AGENT_TOOLS;
