import { CheckCircle2, CircleAlert, Database } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { formatKZT } from "@/lib/utils";
import type { UnitOccupancy } from "@/types/database";

// Этап 1: техническая страница проверки подключения к Supabase.
// На Этапе 2 будет заменена полноценной главной публичного сайта.
export const dynamic = "force-dynamic";

async function loadUnits(): Promise<{ units: UnitOccupancy[]; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return { units: [], error: "Не заданы NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY в .env.local" };
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("unit_occupancy")
      .select("*")
      .order("unit_number");
    if (error) return { units: [], error: error.message };
    return { units: data ?? [], error: null };
  } catch (e) {
    return { units: [], error: e instanceof Error ? e.message : String(e) };
  }
}

export default async function Home() {
  const { units, error } = await loadUnits();
  const free = units.filter((u) => u.status === "free");
  const gla = units.reduce((sum, u) => sum + Number(u.area_sqm), 0);
  const occupiedArea = units.filter((u) => u.status === "occupied").reduce((s, u) => s + Number(u.area_sqm), 0);

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <header className="space-y-1">
        <p className="text-muted-foreground text-sm">Koktal Mall OS · Этап 1</p>
        <h1 className="text-3xl font-semibold">ТРЦ «Коктал», Астана</h1>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="size-5" /> Подключение к Supabase
          </CardTitle>
          <CardDescription>Читаем представление unit_occupancy под ролью гостя (anon).</CardDescription>
        </CardHeader>
        <CardContent>
          {error ? (
            <p className="text-destructive flex items-start gap-2 text-sm">
              <CircleAlert className="mt-0.5 size-4 shrink-0" /> {error}
            </p>
          ) : units.length === 0 ? (
            <p className="flex items-start gap-2 text-sm">
              <CircleAlert className="mt-0.5 size-4 shrink-0" />
              Подключение есть, но таблица пустая — выполните supabase/seed.sql.
            </p>
          ) : (
            <p className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="size-4" /> Подключено: {units.length} помещений, {free.length} свободно,
              GLA {gla.toLocaleString("ru-RU")} м², заполняемость{" "}
              {gla ? Math.round((occupiedArea / gla) * 100) : 0}% по площади.
            </p>
          )}
        </CardContent>
      </Card>

      {units.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Помещения</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Лот</TableHead>
                  <TableHead>Этаж</TableHead>
                  <TableHead className="text-right">Площадь, м²</TableHead>
                  <TableHead className="text-right">Ставка за м²</TableHead>
                  <TableHead>Статус</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {units.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.unit_number}</TableCell>
                    <TableCell>{u.floor}</TableCell>
                    <TableCell className="text-right">{Number(u.area_sqm)}</TableCell>
                    <TableCell className="text-right">{formatKZT(Number(u.base_rate))}</TableCell>
                    <TableCell>
                      {u.status === "occupied" ? (
                        <Badge variant="secondary">{u.brand_name ?? "Занято"}</Badge>
                      ) : u.status === "free" ? (
                        <Badge className="bg-emerald-600 text-white">Свободно</Badge>
                      ) : (
                        <Badge variant="outline">На ремонте</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
