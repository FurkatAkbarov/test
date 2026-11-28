import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";

import { StoreCard } from "@/components/public/store-card";
import { Button } from "@/components/ui/button";
import { CATEGORIES } from "@/lib/content";
import { getStores } from "@/lib/data/public";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Магазины — ТРЦ «Коктал»" };
export const dynamic = "force-dynamic";

type SP = Promise<{ category?: string; floor?: string }>;

function href(params: { category?: string; floor?: string }) {
  const sp = new URLSearchParams();
  if (params.category) sp.set("category", params.category);
  if (params.floor) sp.set("floor", params.floor);
  const q = sp.toString();
  return q ? `/stores?${q}` : "/stores";
}

function Chip({ active, href, children }: { active: boolean; href: string; children: React.ReactNode }) {
  return (
    <Button asChild size="sm" variant={active ? "default" : "outline"} className={cn(active && "bg-brand text-brand-foreground hover:bg-brand/90")}>
      <Link href={href} scroll={false}>{children}</Link>
    </Button>
  );
}

export default async function StoresPage({ searchParams }: { searchParams: SP }) {
  const { category, floor } = await searchParams;
  const { data: stores, error } = await getStores();
  const floors = [...new Set(stores.flatMap((s) => s.floors))].sort();
  const floorNum = floor ? Number(floor) : undefined;

  const filtered = stores.filter(
    (s) => (!category || s.category === category) && (!floorNum || s.floors.includes(floorNum))
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold">Магазины и сервисы</h1>
      <p className="text-muted-foreground mt-1">{stores.length} арендаторов на {floors.length} этажах</p>

      <div className="mt-6 space-y-3">
        <div className="flex flex-wrap gap-2">
          <Chip active={!category} href={href({ floor })}>Все категории</Chip>
          {CATEGORIES.map((c) => (
            <Chip key={c} active={category === c} href={href({ category: c, floor })}>{c}</Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip active={!floor} href={href({ category })}>Все этажи</Chip>
          {floors.map((f) => (
            <Chip key={f} active={floorNum === f} href={href({ category, floor: String(f) })}>{f} этаж</Chip>
          ))}
        </div>
      </div>

      {error && <p className="text-destructive mt-6 text-sm">{error}</p>}

      {filtered.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => <StoreCard key={s.id} store={s} />)}
        </div>
      ) : (
        !error && (
          <div className="text-muted-foreground mt-10 flex flex-col items-center gap-3 text-center">
            <SearchX className="size-8" />
            <p>По этим фильтрам магазинов нет.</p>
            <Button variant="outline" asChild><Link href="/stores">Сбросить фильтры</Link></Button>
          </div>
        )
      )}
    </div>
  );
}
