import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Leaf } from "lucide-react";

import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Коктал · Управление", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b px-4">
        <Link href="/admin/agents" className="flex items-center gap-2 text-sm font-semibold">
          <span className="bg-brand text-brand-foreground grid size-6 place-items-center rounded-md"><Leaf className="size-3.5" /></span>
          Коктал · Управление
        </Link>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/" target="_blank">Сайт <ExternalLink /></Link>
        </Button>
      </header>
      {children}
    </div>
  );
}
