import Link from "next/link";
import { Baby, Clock, Pill, Shirt, ShoppingBasket, Store as StoreIcon, Utensils, type LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { Store } from "@/lib/data/public";
import type { TenantCategory } from "@/types/database";

export const CATEGORY_ICON: Record<TenantCategory, LucideIcon> = {
  Одежда: Shirt,
  Фудкорт: Utensils,
  Услуги: Pill,
  Супермаркет: ShoppingBasket,
  Развлечения: Baby,
};

export function StoreLogo({ store, size = "md" }: { store: Pick<Store, "brand_name" | "category" | "logo_url">; size?: "md" | "lg" }) {
  const Icon = CATEGORY_ICON[store.category] ?? StoreIcon;
  const dim = size === "lg" ? "size-20 text-2xl" : "size-12 text-base";
  if (store.logo_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={store.logo_url} alt={store.brand_name} className={`${dim} rounded-xl border object-contain`} />;
  }
  return (
    <span className={`${dim} bg-brand-soft text-brand grid shrink-0 place-items-center rounded-xl`} aria-hidden>
      <Icon className={size === "lg" ? "size-9" : "size-6"} />
    </span>
  );
}

export function StoreCard({ store }: { store: Store }) {
  return (
    <Link
      href={`/stores/${store.id}`}
      className="bg-card group flex flex-col gap-3 rounded-xl border p-4 transition-shadow hover:shadow-md"
    >
      <div className="flex items-start gap-3">
        <StoreLogo store={store} />
        <div className="min-w-0">
          <p className="truncate font-semibold group-hover:underline">{store.brand_name}</p>
          <p className="text-muted-foreground text-xs">
            {store.floors.map((f) => `${f} этаж`).join(", ")} · лот {store.units.join(", ")}
          </p>
        </div>
      </div>
      <p className="text-muted-foreground line-clamp-2 text-sm">{store.description}</p>
      <div className="mt-auto flex items-center justify-between gap-2">
        <Badge variant="secondary">{store.category}</Badge>
        <span className="text-muted-foreground flex items-center gap-1 text-xs">
          <Clock className="size-3" /> {store.opening_hours}
        </span>
      </div>
    </Link>
  );
}
