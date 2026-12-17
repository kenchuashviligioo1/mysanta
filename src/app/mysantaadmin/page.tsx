import type { Metadata } from "next";
import Link from "next/link";
import { isAdmin } from "@/lib/admin-auth";
import { LIST_LIMIT, listOrders } from "@/lib/admin-orders";
import { logout } from "./actions";
import CreateOrderForm from "./CreateOrderForm";
import LoginForm from "./LoginForm";
import OrderCard, { STATUS } from "./OrderCard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "ადმინ პანელი — MySanta",
  robots: { index: false, follow: false },
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  if (!(await isAdmin().catch(() => false))) {
    return (
      <main className="wrap flex min-h-[70vh] items-center py-16">
        <LoginForm />
      </main>
    );
  }

  const { status } = await searchParams;
  const all = await listOrders();
  const filter = status && status in STATUS ? status : null;
  const orders = filter ? all.filter((o) => o.status === filter) : all;
  const paid = all.filter((o) => o.status === "PAID");

  const tabs = [
    { key: null, label: "ყველა", count: all.length },
    ...Object.entries(STATUS).map(([key, s]) => ({
      key,
      label: s.label,
      count: all.filter((o) => o.status === key).length,
    })),
  ];

  return (
    <main className="wrap py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">შეკვეთები</h1>
        <div className="flex gap-3">
          <a
            href={filter ? `/mysantaadmin?status=${filter}` : "/mysantaadmin"}
            className="btn-line"
          >
            განახლება
          </a>
          <form action={logout}>
            <button type="submit" className="btn-line">
              გასვლა
            </button>
          </form>
        </div>
      </div>

      <p className="mt-4 text-sm text-muted">
        გადახდილი: {paid.length} შეკვეთა,{" "}
        {paid.reduce((sum, o) => sum + o.total, 0)} ₾ (ბოლო {LIST_LIMIT}{" "}
        შეკვეთიდან)
      </p>

      <CreateOrderForm />

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="სტატუსის ფილტრი">
        {tabs.map((t) => (
          <Link
            key={t.label}
            href={t.key ? `/mysantaadmin?status=${t.key}` : "/mysantaadmin"}
            className={`rounded-full border px-4 py-2 text-sm ${filter === t.key ? "border-green bg-green text-white" : "border-line bg-card"}`}
          >
            {t.label} ({t.count})
          </Link>
        ))}
      </nav>

      <div className="mt-6 space-y-3">
        {orders.length === 0 && (
          <p className="text-sm text-muted">შეკვეთები არ არის.</p>
        )}
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    </main>
  );
}
