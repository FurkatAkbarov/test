"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

import { submitLead } from "@/app/actions/leads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BUSINESS_TYPES, type LeadFormState } from "@/lib/lead-schema";
import { cn } from "@/lib/utils";

type Props = {
  unitNumber?: string;
  defaultArea?: number;
  defaultBusinessType?: string;
  className?: string;
};

function Field({ label, error, children, hint }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      {children}
      {error ? <span className="text-destructive text-xs">{error}</span> : hint ? <span className="text-muted-foreground text-xs">{hint}</span> : null}
    </label>
  );
}

export function LeadForm({ unitNumber, defaultArea, defaultBusinessType, className }: Props) {
  const [state, action, pending] = useActionState<LeadFormState, FormData>(submitLead, { status: "idle" });
  const [businessType, setBusinessType] = useState(defaultBusinessType ?? "");
  const errors = state.status === "error" ? state.fieldErrors ?? {} : {};

  if (state.status === "success") {
    return (
      <div className={cn("flex flex-col items-center gap-3 rounded-xl border bg-brand-soft p-8 text-center", className)}>
        <CheckCircle2 className="text-brand size-10" />
        <h3 className="text-lg font-semibold">Заявка отправлена!</h3>
        <p className="text-muted-foreground max-w-sm text-sm">
          Менеджер по аренде свяжется с вами в течение рабочего дня и пришлёт коммерческое предложение.
        </p>
        {state.demo && (
          <p className="text-muted-foreground text-xs">Демо-режим: заявка не сохранена, Supabase ещё не подключён.</p>
        )}
      </div>
    );
  }

  return (
    <form action={action} className={cn("grid gap-4", className)} noValidate>
      {unitNumber && <input type="hidden" name="unit_number" value={unitNumber} />}
      {/* honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Имя *" error={errors.contact_name}>
          <Input name="contact_name" autoComplete="name" placeholder="Айгерим" aria-invalid={!!errors.contact_name} required />
        </Field>
        <Field label="Телефон / WhatsApp *" error={errors.phone}>
          <Input name="phone" type="tel" autoComplete="tel" placeholder="+7 700 000 00 00" aria-invalid={!!errors.phone} required />
        </Field>
        <Field label="Бренд / ТОО / ИП" error={errors.brand_name}>
          <Input name="brand_name" placeholder="Kofe Dala" />
        </Field>
        <Field label="Категория бизнеса *" error={errors.business_type}>
          <input type="hidden" name="business_type" value={businessType} />
          <Select value={businessType} onValueChange={setBusinessType}>
            <SelectTrigger className="w-full" aria-invalid={!!errors.business_type}>
              <SelectValue placeholder="Выберите" />
            </SelectTrigger>
            <SelectContent>
              {BUSINESS_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Желаемая площадь, м²" error={errors.desired_area}>
          <Input name="desired_area" type="number" inputMode="numeric" min={5} max={2000} defaultValue={defaultArea} placeholder="40" />
        </Field>
        {unitNumber && (
          <Field label="Помещение">
            <Input value={`Лот ${unitNumber}`} disabled readOnly />
          </Field>
        )}
      </div>
      <Field label="Комментарий" error={errors.comment} hint="Концепция, сроки открытия, технические требования (вода, вытяжка, мощность)">
        <textarea
          name="comment"
          rows={3}
          maxLength={1000}
          className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 dark:bg-input/30 min-h-20 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs outline-none focus-visible:ring-[3px] md:text-sm"
          placeholder="Хотим открыть кофейню to-go в феврале, нужна вода"
        />
      </Field>

      {state.status === "error" && <p className="text-destructive text-sm">{state.message}</p>}

      <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground text-xs">Нажимая «Отправить», вы соглашаетесь на обработку персональных данных.</p>
        <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
          {pending ? <Loader2 className="animate-spin" /> : <Send />} Отправить заявку
        </Button>
      </div>
    </form>
  );
}
