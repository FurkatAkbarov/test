import type { Metadata } from "next";

import { FloorMap } from "@/components/public/floor-map";
import { getUnits } from "@/lib/data/public";

export const metadata: Metadata = { title: "План этажей — ТРЦ «Коктал»" };
export const dynamic = "force-dynamic";

type SP = Promise<{ floor?: string; unit?: string; free?: string }>;

export default async function MapPage({ searchParams }: { searchParams: SP }) {
  const { floor, unit, free } = await searchParams;
  const { data: units, error } = await getUnits();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold">План этажей</h1>
      <p className="text-muted-foreground mt-1">Нажмите на помещение, чтобы узнать подробности или забронировать свободный лот.</p>
      <div className="mt-6">
        {error ? (
          <p className="text-destructive text-sm">{error}</p>
        ) : (
          <FloorMap
            // key: при переходе по ссылке с другими параметрами компонент сбрасывает состояние
            key={`${floor}-${unit}-${free}`}
            units={units}
            initialFloor={floor ? Number(floor) : undefined}
            initialUnit={unit}
            initialFreeOnly={free === "1"}
          />
        )}
      </div>
    </div>
  );
}
