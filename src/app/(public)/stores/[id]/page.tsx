import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Map, MapPin } from "lucide-react";

import { StoreLogo } from "@/components/public/store-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getStore } from "@/lib/data/public";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { data } = await getStore((await params).id);
  return { title: data ? `${data.brand_name} — ТРЦ «Коктал»` : "Магазин не найден" };
}

export default async function StorePage({ params }: { params: Params }) {
  const { data: store } = await getStore((await params).id);
  if (!store) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Button variant="ghost" size="sm" asChild className="-ml-3">
        <Link href="/stores"><ArrowLeft /> Все магазины</Link>
      </Button>
      <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-start">
        <StoreLogo store={store} size="lg" />
        <div className="space-y-3">
          <div>
            <h1 className="text-3xl font-semibold">{store.brand_name}</h1>
            <Badge variant="secondary" className="mt-2">{store.category}</Badge>
          </div>
          <p className="text-muted-foreground">{store.description}</p>
          <ul className="space-y-1.5 text-sm">
            <li className="flex items-center gap-2">
              <MapPin className="text-muted-foreground size-4" />
              {store.floors.map((f) => `${f} этаж`).join(", ")}, помещение {store.units.join(", ")}
            </li>
            <li className="flex items-center gap-2"><Clock className="text-muted-foreground size-4" /> {store.opening_hours}</li>
          </ul>
          <Button asChild variant="outline">
            <Link href={`/map?floor=${store.floors[0]}&unit=${store.units[0]}`}><Map /> Показать на плане</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
