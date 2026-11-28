import { z } from "zod";

export const BUSINESS_TYPES = [
  "Одежда и обувь",
  "Кофейня / общепит",
  "Фудкорт",
  "Услуги",
  "Красота и здоровье",
  "Развлечения / дети",
  "Продукты / супермаркет",
  "Другое",
] as const;

// Казахстанский номер: +7 / 8, 10 цифр после кода страны
const phoneRe = /^(\+7|8|7)?\s*\(?\d{3}\)?[\s-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}$/;

export const leadSchema = z.object({
  contact_name: z.string({ message: "Укажите имя" }).trim().min(2, "Укажите имя").max(100),
  phone: z.string({ message: "Укажите телефон" }).trim().regex(phoneRe, "Номер в формате +7 700 000 00 00"),
  brand_name: z.string().trim().max(150).optional(),
  business_type: z.enum(BUSINESS_TYPES, { message: "Выберите категорию" }),
  desired_area: z.coerce
    .number({ message: "Укажите площадь числом" })
    .min(5, "Минимум 5 м²")
    .max(2000, "Максимум 2000 м²")
    .optional(),
  comment: z.string().trim().max(1000, "Не более 1000 символов").optional(),
  unit_number: z.string().trim().max(10).optional(),
});

export type LeadFormState =
  | { status: "idle" }
  | { status: "success"; demo: boolean }
  | { status: "error"; message: string; fieldErrors?: Partial<Record<string, string>> };
