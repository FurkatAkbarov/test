import Link from "next/link";
import { Leaf } from "lucide-react";

import { Button } from "@/components/ui/button";

const NAV = [
  { href: "/stores", label: "Магазины" },
  { href: "/map", label: "План этажей" },
  { href: "/#promos", label: "Акции" },
  { href: "/#contacts", label: "Контакты" },
];

export function SiteHeader() {
  return (
    <header className="bg-background/90 sticky top-0 z-40 border-b backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-semibold">
          <span className="bg-brand text-brand-foreground grid size-8 place-items-center rounded-lg">
            <Leaf className="size-4" />
          </span>
          <span className="leading-tight">
            Коктал
            <span className="text-muted-foreground block text-[11px] font-normal">торговый центр · Астана</span>
          </span>
        </Link>
        <nav className="hidden flex-1 items-center justify-center gap-1 md:flex">
          {NAV.map((n) => (
            <Button key={n.href} variant="ghost" size="sm" asChild>
              <Link href={n.href}>{n.label}</Link>
            </Button>
          ))}
        </nav>
        <Button asChild size="sm" className="bg-brand text-brand-foreground hover:bg-brand/90 ml-auto md:ml-0">
          <Link href="/rent">Стать арендатором</Link>
        </Button>
      </div>
      <nav className="flex gap-1 overflow-x-auto border-t px-2 py-1 md:hidden">
        {NAV.map((n) => (
          <Button key={n.href} variant="ghost" size="sm" asChild>
            <Link href={n.href}>{n.label}</Link>
          </Button>
        ))}
      </nav>
    </header>
  );
}
