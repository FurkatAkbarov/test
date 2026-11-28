import Link from "next/link";
import { ArrowRight, CalendarDays, Clock, Map, MapPin, Store as StoreIcon } from "lucide-react";

import { StoreCard } from "@/components/public/store-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CATEGORIES, MALL, PROMOS } from "@/lib/content";
import { getStores, getUnits } from "@/lib/data/public";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ data: stores }, { data: units }] = await Promise.all([getStores(), getUnits()]);
  const free = units.filter((u) => u.status === "free");
  const floors = new Set(units.map((u) => u.floor)).size;
  const freeAreas = free.map((u) => u.area_sqm);

  return (
    <>
      {/* Hero */}
      <section className="from-brand/95 to-brand relative overflow-hidden bg-gradient-to-br text-white">
        <svg className="absolute -right-24 -bottom-24 size-[28rem] opacity-15" viewBox="0 0 200 200" aria-hidden>
          <path fill="currentColor" d="M100 10c40 30 60 70 50 120-8 40-30 60-50 60s-42-20-50-60C40 80 60 40 100 10Z" />
        </svg>
        <div className="relative mx-auto grid max-w-6xl gap-8 px-4 py-14 md:py-20">
          <div className="max-w-2xl space-y-5">
            <Badge className="bg-white/15 text-white">Астана</Badge>
            <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">
              {MALL.name} — всё нужное рядом с домом
            </h1>
            <p className="text-lg text-white/85">
              {stores.length} магазинов и сервисов на {floors} этажах: супермаркет, мода, фудкорт и детский парк.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" variant="secondary">
                <Link href="/stores"><StoreIcon /> Все магазины</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white">
                <Link href="/map"><Map /> План этажей</Link>
              </Button>
            </div>
          </div>
          <dl className="grid max-w-2xl gap-4 text-sm sm:grid-cols-2">
            <div className="flex gap-3 rounded-xl bg-white/10 p-4">
              <Clock className="size-5 shrink-0" />
              <div><dt className="font-medium">{MALL.hours}</dt><dd className="text-white/75">{MALL.hoursNote}</dd></div>
            </div>
            <div className="flex gap-3 rounded-xl bg-white/10 p-4">
              <MapPin className="size-5 shrink-0" />
              <div><dt className="font-medium">Адрес</dt><dd className="text-white/75">{MALL.address}</dd></div>
            </div>
          </dl>
        </div>
      </section>

      {/* Категории */}
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Button key={c} variant="outline" size="sm" asChild>
              <Link href={`/stores?category=${encodeURIComponent(c)}`}>{c}</Link>
            </Button>
          ))}
        </div>
      </section>

      {/* Акции */}
      <section id="promos" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-12">
        <h2 className="text-2xl font-semibold">Акции и события</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {PROMOS.map((p) => (
            <article key={p.id} className="bg-card flex flex-col gap-3 rounded-xl border p-5">
              <div className="flex items-center justify-between">
                <Badge variant="secondary">{p.tag}</Badge>
                <span className="text-muted-foreground flex items-center gap-1 text-xs"><CalendarDays className="size-3" />{p.dates}</span>
              </div>
              <h3 className="font-semibold">{p.title}</h3>
              <p className="text-muted-foreground text-sm">{p.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Магазины */}
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold">Магазины</h2>
          <Button variant="link" asChild className="px-0"><Link href="/stores">Все {stores.length} <ArrowRight /></Link></Button>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stores.slice(0, 6).map((s) => <StoreCard key={s.id} store={s} />)}
        </div>
      </section>

      {/* Аренда */}
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <div className="bg-brand-soft flex flex-col gap-5 rounded-2xl p-6 md:flex-row md:items-center md:justify-between md:p-10">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl font-semibold">Откройте свой бизнес в «Коктале»</h2>
            <p className="text-muted-foreground">
              {freeAreas.length > 0
                ? `Сейчас свободно ${free.length} помещений от ${Math.min(...freeAreas)} до ${Math.max(...freeAreas)} м² — у входа, на фудкорте и в галерее.`
                : "Свободных помещений сейчас нет — оставьте заявку, и мы сообщим, когда появится подходящая площадь."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-brand text-brand-foreground hover:bg-brand/90"><Link href="/rent">Стать арендатором</Link></Button>
            <Button asChild size="lg" variant="outline"><Link href="/map?free=1">Свободные площади</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}
