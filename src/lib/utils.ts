import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Форматирование суммы в тенге: 1 250 000 ₸ */
export function formatKZT(value: number | null | undefined) {
  if (value == null) return "—";
  return new Intl.NumberFormat("ru-KZ", { maximumFractionDigits: 0 }).format(value) + " ₸";
}
