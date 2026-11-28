import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ТРЦ «Коктал» — Астана",
  description: "Магазины, план этажей, акции и аренда помещений в ТРЦ «Коктал», г. Астана.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body className="antialiased">{children}</body>
    </html>
  );
}
