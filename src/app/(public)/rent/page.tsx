import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Handshake, Ruler, Users } from "lucide-react";

import { LeadForm } from "@/components/public/lead-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MALL } from "@/lib/content";
import { getUnits } from "@/lib/data/public";
import { formatKZT } from "@/lib/utils";

export const metadata: Metadata = { title: "Аренда помещений — ТРЦ «Коктал»" };
export const dynamic = "force-dynamic";

type SP = Promise<{ unit?: string }>;

const BENEFITS = [
  { icon: Users, title: "Стабильный трафик", text: "Якорный супермаркет и детский парк приводят семьи каждый день." },
  { icon: Building2, title: "Готовые помещения", text: "Отделка white box, вода и вытяжка в зонах общепита." },
  { icon: Handshake, title: "Гибкие условия", text: "Арендные каникулы на время ремонта, договор от 11 месяцев." },
];

export default async function RentPage({ searchParams }: { searchParams: SP }) {
  const { unit } = await searchParams;
  const { data: units } = await getUnits();
  const free = units.filter((u) => u.status === "free").sort((a, b) => a.floor - b.floor || a.area_sqm - b.area_sqm);
  const selected = free.find((u) => u.unit_number === unit);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold">Аренда помещений</h1>
      <p className="text-muted-foreground mt-1 max-w-2xl">
        Оставьте заявку — менеджер подберёт помещение под ваш формат и пришлёт коммерческое предложение. Вопросы:{" "}
        {MALL.rentEmail}, WhatsApp {MALL.whatsapp}.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {BENEFITS.map((b) => (
          <div key={b.title} className="flex gap-3 rounded-xl border p-4">
            <b.icon className="text-brand size-5 shrink-0" />
            <div>
              <p className="font-medium">{b.title}</p>
              <p className="text-muted-foreground text-sm">{b.text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader>
            <CardTitle>Заявка на аренду{selected ? ` · лот ${selected.unit_number}` : ""}</CardTitle>
          </CardHeader>
          <CardContent>
            <LeadForm unitNumber={selected?.unit_number} defaultArea={selected?.area_sqm} />
          </CardContent>
        </Card>

        <aside className="space-y-3">
          <h2 className="font-semibold">Свободные помещения · {free.length}</h2>
          {free.map((u) => (
            <Link
              key={u.id}
              href={`/rent?unit=${u.unit_number}`}
              scroll={false}
              className={`hover:bg-muted/50 flex items-start justify-between gap-3 rounded-xl border p-3 text-sm transition-colors ${
                u.unit_number === selected?.unit_number ? "border-brand bg-brand-soft" : ""
              }`}
            >
              <div>
                <p className="font-medium">Лот {u.unit_number} · {u.floor} этаж</p>
                <p className="text-muted-foreground text-xs">{u.category_hint}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="flex items-center justify-end gap-1 font-medium"><Ruler className="size-3" />{u.area_sqm} м²</p>
                <p className="text-muted-foreground text-xs">{formatKZT(u.area_sqm * u.base_rate)}/мес</p>
              </div>
            </Link>
          ))}
          <Link href="/map?free=1" className="text-brand block text-sm hover:underline">Смотреть на плане →</Link>
        </aside>
      </div>
    </div>
  );
}
