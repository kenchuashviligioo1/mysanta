import Link from "next/link";
import { getOrder, syncPayment, type OrderRecord } from "@/lib/orders";
import AutoRefresh from "./AutoRefresh";

const VIEWS = {
  PAID: { label: "გადახდილია", title: "მადლობა, შეკვეთა მიღებულია", text: "სანტა უკვე საქმეს შეუდგა. ვიდეო რომ მზად იქნება, მეილზე მიიღებთ კოდს კაბინეტში შესასვლელად." },
  PENDING_PAYMENT: { label: "მოწმდება", title: "გადახდა მოწმდება", text: "ბანკის დადასტურებას ველოდებით. გვერდი ავტომატურად განახლდება." },
  FAILED: { label: "ვერ შესრულდა", title: "გადახდა ვერ შესრულდა", text: "შეკვეთა არ დადასტურებულა. სცადეთ ხელახლა ან მოგვწერეთ." },
  REFUNDED: { label: "დაბრუნებულია", title: "თანხა დაბრუნებულია", text: "კითხვების შემთხვევაში მოგვწერეთ." },
};

async function loadOrder(orderId: string): Promise<OrderRecord | null> {
  try {
    const order = await getOrder(orderId);
    if (order?.status !== "PENDING_PAYMENT") return order;
    // callback თუ დაიგვიანა, სტატუსს პირდაპირ ბანკს ვეკითხებით
    return await syncPayment(orderId).catch((e) => {
      console.error(e);
      return order;
    });
  } catch (e) {
    console.error(e);
    return null;
  }
}

export default async function OrderResult({ orderId, intent }: { orderId?: string; intent: "success" | "fail" }) {
  const order = orderId ? await loadOrder(orderId) : null;

  // fail გვერდზე დაუდასტურებელი შეკვეთა წარუმატებლად ჩანს (ბაზაში სტატუსს მხოლოდ ბანკი ცვლის)
  const status = order && intent === "fail" && order.status === "PENDING_PAYMENT" ? "FAILED" : order?.status;
  const view = status ? VIEWS[status] : null;

  const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
  const message = order ? `გამარჯობა! ჩემი შეკვეთის ნომერია ${order.orderNumber}.` : "გამარჯობა! მაქვს კითხვა შეკვეთაზე.";

  return (
    <main className="wrap flex min-h-[70vh] items-center justify-center py-16">
      <div className="card w-full max-w-md p-8 text-center">
        <h1 className="text-xl font-semibold">{view?.title ?? "შეკვეთა ვერ მოიძებნა"}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {view?.text ?? "თუ თანხა ჩამოგეჭრათ, მოგვწერეთ და შევამოწმებთ."}
        </p>

        {order && view && (
          <dl className="mt-8 space-y-3 border-y border-line py-5 text-sm">
            <div className="flex justify-between"><dt className="text-muted">შეკვეთის ნომერი</dt><dd>{order.orderNumber}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">სტატუსი</dt><dd>{view.label}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">თანხა</dt><dd>{order.total} ₾</dd></div>
          </dl>
        )}

        <div className="mt-8 flex flex-col gap-3">
          {phone && (
            <a href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="btn-primary">
              მოგვწერეთ WhatsApp-ზე
            </a>
          )}
          <Link href={status === "FAILED" ? "/order" : "/"} className="btn-line">
            {status === "FAILED" ? "ხელახლა ცდა" : "მთავარზე დაბრუნება"}
          </Link>
        </div>
        {status === "PENDING_PAYMENT" && <AutoRefresh />}
      </div>
    </main>
  );
}
