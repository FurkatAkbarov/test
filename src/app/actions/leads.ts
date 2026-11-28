"use server";

import { leadSchema, type LeadFormState } from "@/lib/lead-schema";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

const empty = (v: FormDataEntryValue | null) => {
  const s = typeof v === "string" ? v.trim() : "";
  return s === "" ? undefined : s;
};

export async function submitLead(_prev: LeadFormState, formData: FormData): Promise<LeadFormState> {
  // Honeypot: поле скрыто от людей, боты его заполняют
  if (empty(formData.get("website"))) return { status: "success", demo: false };

  const parsed = leadSchema.safeParse({
    contact_name: empty(formData.get("contact_name")),
    phone: empty(formData.get("phone")),
    brand_name: empty(formData.get("brand_name")),
    business_type: empty(formData.get("business_type")),
    desired_area: empty(formData.get("desired_area")),
    comment: empty(formData.get("comment")),
    unit_number: empty(formData.get("unit_number")),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      fieldErrors[key] ??= issue.message;
    }
    return { status: "error", message: "Проверьте поля формы", fieldErrors };
  }

  const { unit_number, comment, ...lead } = parsed.data;
  const fullComment = [unit_number && `Интересует лот ${unit_number}.`, comment].filter(Boolean).join(" ") || null;

  if (!isSupabaseConfigured()) {
    console.info("[demo] Заявка на аренду (не сохранена — Supabase не подключён):", { ...lead, comment: fullComment });
    return { status: "success", demo: true };
  }

  const supabase = await createClient();
  // Без .select(): гость имеет право только на insert, чтение leads ему закрыто RLS.
  const { error } = await supabase.from("leads").insert({
    contact_name: lead.contact_name,
    phone: lead.phone,
    brand_name: lead.brand_name ?? null,
    business_type: lead.business_type,
    desired_area: lead.desired_area ?? null,
    comment: fullComment,
  });

  if (error) {
    console.error("submitLead:", error.message);
    return { status: "error", message: "Не удалось отправить заявку. Попробуйте ещё раз или напишите нам в WhatsApp." };
  }
  return { status: "success", demo: false };
}
