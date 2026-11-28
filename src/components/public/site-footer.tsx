import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

import { MALL } from "@/lib/content";

export function SiteFooter() {
  return (
    <footer id="contacts" className="bg-muted/40 mt-16 border-t">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-semibold">{MALL.name}</p>
          <p className="text-muted-foreground mt-2 text-sm">Магазины, фудкорт и развлечения для всей семьи.</p>
        </div>
        <ul className="space-y-2 text-sm">
          <li className="flex gap-2"><MapPin className="text-muted-foreground mt-0.5 size-4 shrink-0" />{MALL.address}</li>
          <li className="flex gap-2"><Clock className="text-muted-foreground mt-0.5 size-4 shrink-0" />{MALL.hours}<br />{MALL.hoursNote}</li>
        </ul>
        <ul className="space-y-2 text-sm">
          <li className="flex gap-2"><Phone className="text-muted-foreground mt-0.5 size-4 shrink-0" />{MALL.phone}</li>
          <li className="flex gap-2"><Mail className="text-muted-foreground mt-0.5 size-4 shrink-0" />{MALL.email}</li>
        </ul>
        <ul className="space-y-2 text-sm">
          <li><Link className="hover:underline" href="/stores">Магазины</Link></li>
          <li><Link className="hover:underline" href="/map">План этажей</Link></li>
          <li><Link className="hover:underline" href="/rent">Аренда помещений</Link></li>
        </ul>
      </div>
      <p className="text-muted-foreground border-t py-4 text-center text-xs">© {new Date().getFullYear()} {MALL.name}, {MALL.city}</p>
    </footer>
  );
}
