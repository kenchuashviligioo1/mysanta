import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getOrder } from "@/lib/orders";
import { finishTestPayment } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "სატესტო გადახდა — MySanta", robots: { index: false } };

export default async function TestPayPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  if (process.env.TEST_PAYMENTS !== "true") notFound();
  const { order: id } = await searchParams;
  const order = id ? await getOrder(id) : null;
  if (!order || order.bogOrderId) notFound();

  return (
    <section className="mx-auto max-w-lg px-5 py-14">
      <div className="rounded-3xl border-2 border-dashed border-honey bg-white p-7 text-center shadow-sm">
        <p className="inline-block rounded-full bg-honey/40 px-3 py-1 text-xs font-bold text-berry">სატესტო რეჟიმი</p>
        <h1 className="mt-4 text-2xl font-bold text-berry">სატესტო გადახდა</h1>
        <p className="mt-2 text-sm text-muted">
          ეს არის ბანკის შემცვლელი გვერდი. რეალური თანხა არ ჩამოიჭრება.
        </p>
        <dl className="mt-6 space-y-2 text-left text-sm">
          <div className="flex justify-between"><dt>შეკვეთა</dt><dd className="font-semibold">{order.orderNumber}</dd></div>
          <div className="flex justify-between"><dt>თანხა</dt><dd className="font-semibold">{order.total} ₾</dd></div>
        </dl>
        {order.status === "PENDING_PAYMENT" ? (
          <form action={finishTestPayment} className="mt-7 grid gap-3">
            <input type="hidden" name="order" value={id} />
            <button name="outcome" value="PAID" className="rounded-full bg-green px-5 py-3 font-semibold text-white">
              გადახდა წარმატებით
            </button>
            <button name="outcome" value="FAILED" className="rounded-full border border-red px-5 py-3 font-semibold text-red">
              გადახდის უარყოფა
            </button>
          </form>
        ) : (
          <p className="mt-6 text-sm font-semibold text-berry">ეს შეკვეთა უკვე დამუშავებულია.</p>
        )}
      </div>
    </section>
  );
}
