/**
 * Типы БД Koktal Mall OS. Написаны вручную по supabase/schema.sql.
 * Когда проект подключён, их можно перегенерировать:
 *   npx supabase gen types typescript --project-id <id> > src/types/database.ts
 */

export type UserRole = "admin" | "staff" | "tenant";
export type UnitStatus = "free" | "occupied" | "repair";
export type TenantCategory = "Одежда" | "Фудкорт" | "Услуги" | "Супермаркет" | "Развлечения";
export type ContractStatus = "draft" | "active" | "terminated" | "expired";
export type LeadStatus = "new" | "in_progress" | "proposal_sent" | "won" | "lost";
export type InvoiceStatus = "paid" | "pending" | "overdue";
export type StaffDepartment = "Клининг" | "Эксплуатация" | "Охрана" | "Администрация";
export type StaffStatus = "active" | "vacation" | "sick" | "fired";
export type TicketCategory = "Клининг" | "Электрика" | "Сантехника" | "Охрана";
export type TicketPriority = "low" | "medium" | "high" | "critical";
export type TicketStatus = "new" | "in_progress" | "done";
export type AgentType = "broker" | "lawyer" | "accountant" | "facility" | "hr";

type Table<Row, Required extends keyof Row> = {
  Row: Row;
  Insert: Partial<Row> & Pick<Row, Required>;
  Update: Partial<Row>;
  Relationships: [];
};

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  created_at: string;
}

export interface Unit {
  id: string;
  unit_number: string;
  floor: number;
  area_sqm: number;
  base_rate: number;
  status: UnitStatus;
  category_hint: string | null;
  created_at: string;
}

export interface Tenant {
  id: string;
  user_id: string | null;
  brand_name: string;
  legal_name: string;
  bin_iin: string;
  contact_phone: string | null;
  category: TenantCategory;
  description: string | null;
  logo_url: string | null;
  opening_hours: string | null;
  created_at: string;
}

/** Поля арендатора, доступные гостю (anon). Только их можно select-ить на публичных страницах. */
export const PUBLIC_TENANT_COLUMNS = "id, brand_name, category, description, logo_url, opening_hours" as const;
export type PublicTenant = Pick<Tenant, "id" | "brand_name" | "category" | "description" | "logo_url" | "opening_hours">;

export interface Contract {
  id: string;
  unit_id: string;
  tenant_id: string;
  contract_number: string;
  start_date: string;
  end_date: string;
  monthly_rent: number;
  penalty_rate: number;
  status: ContractStatus;
  created_at: string;
}

export interface Lead {
  id: string;
  contact_name: string;
  phone: string;
  brand_name: string | null;
  business_type: string | null;
  desired_area: number | null;
  comment: string | null;
  status: LeadStatus;
  ai_proposal_draft: string | null;
  created_at: string;
}

export interface Invoice {
  id: string;
  contract_id: string;
  period_month: string;
  amount: number;
  description: string | null;
  due_date: string;
  status: InvoiceStatus;
  paid_at: string | null;
  created_at: string;
}

export interface Staff {
  id: string;
  full_name: string;
  position: string;
  department: StaffDepartment;
  shift_schedule: string | null;
  phone: string | null;
  salary: number | null;
  status: StaffStatus;
  created_at: string;
}

export interface Ticket {
  id: string;
  unit_id: string | null;
  created_by: string | null;
  location: string | null;
  category: TicketCategory;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  assigned_to: string | null;
  photo_url: string | null;
  photo_after_url: string | null;
  created_at: string;
  closed_at: string | null;
}

export interface AgentMessage {
  id: string;
  agent_type: AgentType;
  user_id: string;
  role: "user" | "assistant" | "tool";
  content: string;
  created_at: string;
}

export interface UnitOccupancy {
  id: string;
  unit_number: string;
  floor: number;
  area_sqm: number;
  base_rate: number;
  status: UnitStatus;
  category_hint: string | null;
  tenant_id: string | null;
  brand_name: string | null;
  tenant_category: TenantCategory | null;
  logo_url: string | null;
}

export type Database = {
  public: {
    Tables: {
      profiles: Table<Profile, "id" | "email">;
      units: Table<Unit, "unit_number" | "floor" | "area_sqm" | "base_rate">;
      tenants: Table<Tenant, "brand_name" | "legal_name" | "bin_iin" | "category">;
      contracts: Table<Contract, "unit_id" | "tenant_id" | "contract_number" | "start_date" | "end_date" | "monthly_rent">;
      leads: Table<Lead, "contact_name" | "phone">;
      invoices: Table<Invoice, "contract_id" | "period_month" | "amount" | "due_date">;
      staff: Table<Staff, "full_name" | "position" | "department">;
      tickets: Table<Ticket, "category" | "description">;
      agent_messages: Table<AgentMessage, "agent_type" | "user_id" | "role" | "content">;
    };
    Views: {
      unit_occupancy: { Row: UnitOccupancy; Relationships: [] };
    };
    Functions: {
      get_my_role: { Args: Record<string, never>; Returns: UserRole | null };
      is_mall_staff: { Args: Record<string, never>; Returns: boolean };
      my_tenant_id: { Args: Record<string, never>; Returns: string | null };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
