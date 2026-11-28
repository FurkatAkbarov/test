import { Info } from "lucide-react";

export function DemoBanner({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div className="border-b border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
      <p className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 text-xs">
        <Info className="size-3.5 shrink-0" />
        Демо-режим: Supabase не подключён, показаны тестовые данные. Заполните .env.local — см. README.
      </p>
    </div>
  );
}
