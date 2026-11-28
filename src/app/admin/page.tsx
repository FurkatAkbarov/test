import { redirect } from "next/navigation";

// Дашборд — Этап 3. Пока открываем рабочее пространство агентов.
export default function AdminPage() {
  redirect("/admin/agents");
}
