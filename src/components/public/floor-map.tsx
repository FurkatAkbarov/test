"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpDown, DoorOpen, Hammer, Toilet, UtensilsCrossed } from "lucide-react";

import { LeadForm } from "@/components/public/lead-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GRID, LANDMARKS, UNIT_LAYOUT, type Cell, type Landmark } from "@/lib/floor-plan";
import { cn, formatKZT } from "@/lib/utils";
import type { UnitOccupancy } from "@/types/database";

const LANDMARK_ICON = { entrance: DoorOpen, escalator: ArrowUpDown, wc: Toilet, zone: UtensilsCrossed };

const place = (c: Cell) => ({
  gridColumn: `${c.col} / span ${c.w}`,
  gridRow: `${c.row} / span ${c.h}`,
});

type Props = {
  units: UnitOccupancy[];
  initialFloor?: number;
  initialUnit?: string;
  initialFreeOnly?: boolean;
};

export function FloorMap({ units, initialFloor, initialUnit, initialFreeOnly = false }: Props) {
  const floors = [...new Set(units.map((u) => u.floor))].sort();
  const [floor, setFloor] = useState(initialFloor && floors.includes(initialFloor) ? initialFloor : floors[0] ?? 1);
  const [freeOnly, setFreeOnly] = useState(initialFreeOnly);
  const [selected, setSelected] = useState<UnitOccupancy | null>(
    () => units.find((u) => u.unit_number === initialUnit) ?? null
  );
  const [booking, setBooking] = useState(false);

  const floorUnits = units.filter((u) => u.floor === floor);
  const placed = floorUnits.filter((u) => UNIT_LAYOUT[u.unit_number]);
  const unplaced = floorUnits.filter((u) => !UNIT_LAYOUT[u.unit_number]);
  const freeCount = floorUnits.filter((u) => u.status === "free").length;

  const open = (u: UnitOccupancy) => {
    setBooking(false);
    setSelected(u);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={String(floor)} onValueChange={(v) => setFloor(Number(v))}>
          <TabsList>
            {floors.map((f) => (
              <TabsTrigger key={f} value={String(f)} className="px-4">{f} этаж</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <Legend className="bg-free-soft border-free" label={`Свободно · ${freeCount}`} />
          <Legend className="bg-card border-border" label="Занято" />
          <Legend className="bg-muted border-dashed" label="На ремонте" />
          <Button size="sm" variant={freeOnly ? "default" : "outline"} onClick={() => setFreeOnly((v) => !v)}>
            {freeOnly ? "Показать все" : "Только свободные"}
          </Button>
        </div>
      </div>

      {/* Схема: на узком экране прокручивается внутри блока */}
      <div className="bg-muted/40 overflow-x-auto rounded-2xl border p-3">
        <div
          className="grid min-w-[640px] gap-1.5"
          style={{ gridTemplateColumns: `repeat(${GRID.cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${GRID.rows}, 64px)` }}
        >
          {/* Галерея */}
          <div className="border-muted-foreground/20 rounded-lg border border-dashed" style={place({ col: 5, row: 3, w: 8, h: 1 })} />
          {(LANDMARKS[floor] ?? []).map((l: Landmark) => {
            const Icon = LANDMARK_ICON[l.kind];
            return (
              <div key={l.label} style={place(l)} className="text-muted-foreground flex items-center justify-center gap-1.5 rounded-lg text-xs">
                <Icon className="size-4" /> {l.label}
              </div>
            );
          })}
          {placed.map((u) => (
            <UnitTile
              key={u.id}
              unit={u}
              dimmed={freeOnly && u.status !== "free"}
              active={selected?.id === u.id}
              onClick={() => open(u)}
            />
          ))}
        </div>
      </div>

      <p className="text-muted-foreground -mt-2 text-xs md:hidden">← Схему можно листать в сторону →</p>

      {/* На телефоне — список помещений этажа: свободные сверху */}
      <ul className="divide-y rounded-xl border md:hidden">
        {[...floorUnits]
          .filter((u) => !freeOnly || u.status === "free")
          .sort((a, b) => Number(b.status === "free") - Number(a.status === "free") || a.unit_number.localeCompare(b.unit_number))
          .map((u) => (
            <li key={u.id}>
              <button type="button" onClick={() => open(u)} className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm">
                <span>
                  <span className="text-muted-foreground font-mono text-xs">{u.unit_number}</span>{" "}
                  <span className="font-medium">{u.status === "free" ? `${u.area_sqm} м²` : u.status === "repair" ? "На ремонте" : u.brand_name}</span>
                </span>
                {u.status === "free" ? (
                  <Badge className="bg-free text-white">Свободно</Badge>
                ) : (
                  <span className="text-muted-foreground text-xs">{u.tenant_category}</span>
                )}
              </button>
            </li>
          ))}
      </ul>

      {unplaced.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="text-muted-foreground text-xs">Не на схеме:</span>
          {unplaced.map((u) => (
            <Button key={u.id} size="sm" variant="outline" onClick={() => open(u)}>Лот {u.unit_number}</Button>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {selected.status === "occupied" && selected.brand_name ? selected.brand_name : `Помещение ${selected.unit_number}`}
                </DialogTitle>
                <DialogDescription>
                  Лот {selected.unit_number} · {selected.floor} этаж · {selected.area_sqm} м²
                </DialogDescription>
              </DialogHeader>

              {selected.status === "free" && !booking && (
                <div className="space-y-4">
                  <dl className="grid grid-cols-2 gap-3 text-sm">
                    <Stat label="Площадь" value={`${selected.area_sqm} м²`} />
                    <Stat label="Ставка" value={`${formatKZT(selected.base_rate)} / м²`} />
                    <Stat label="Аренда в месяц" value={formatKZT(selected.area_sqm * selected.base_rate)} strong />
                    <Stat label="Рекомендуемый формат" value={selected.category_hint ?? "Любой"} />
                  </dl>
                  <p className="text-muted-foreground text-xs">Без учёта коммунальных платежей. Итоговые условия — в коммерческом предложении.</p>
                  <Button className="bg-brand text-brand-foreground hover:bg-brand/90 w-full" size="lg" onClick={() => setBooking(true)}>
                    Забронировать
                  </Button>
                </div>
              )}

              {selected.status === "free" && booking && (
                <LeadForm unitNumber={selected.unit_number} defaultArea={selected.area_sqm} />
              )}

              {selected.status === "occupied" && (
                <div className="space-y-4">
                  {selected.tenant_category && <Badge variant="secondary">{selected.tenant_category}</Badge>}
                  {selected.tenant_id && (
                    <Button asChild variant="outline" className="w-full">
                      <Link href={`/stores/${selected.tenant_id}`}>Страница магазина</Link>
                    </Button>
                  )}
                </div>
              )}

              {selected.status === "repair" && (
                <p className="text-muted-foreground flex items-center gap-2 text-sm">
                  <Hammer className="size-4" /> Помещение на ремонте. Оставьте заявку — сообщим, когда освободится.
                </p>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function UnitTile({ unit, dimmed, active, onClick }: { unit: UnitOccupancy; dimmed: boolean; active: boolean; onClick: () => void }) {
  const cell = UNIT_LAYOUT[unit.unit_number];
  const free = unit.status === "free";
  return (
    <button
      type="button"
      onClick={onClick}
      style={place(cell)}
      aria-label={free ? `Свободно: лот ${unit.unit_number}, ${unit.area_sqm} м²` : `${unit.brand_name ?? "Занято"}, лот ${unit.unit_number}`}
      className={cn(
        "flex flex-col items-start justify-between overflow-hidden rounded-lg border p-2 text-left text-xs transition-all",
        "focus-visible:ring-ring/50 outline-none hover:shadow-md focus-visible:ring-[3px]",
        free && "bg-free-soft border-free hover:bg-free/20",
        unit.status === "occupied" && "bg-card",
        unit.status === "repair" && "bg-muted border-dashed",
        dimmed && "opacity-30",
        active && "ring-brand ring-2"
      )}
    >
      <span className="text-muted-foreground font-mono text-[10px]">{unit.unit_number}</span>
      <span className="line-clamp-2 font-medium">
        {free ? `${unit.area_sqm} м²` : unit.status === "repair" ? "Ремонт" : unit.brand_name}
      </span>
      {free && cell.h * cell.w >= 2 && <span className="text-free text-[10px] font-semibold">Свободно</span>}
    </button>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("size-3 rounded-sm border", className)} /> {label}
    </span>
  );
}

function Stat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="bg-muted/50 rounded-lg p-3">
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className={cn("mt-0.5", strong && "text-base font-semibold")}>{value}</dd>
    </div>
  );
}
