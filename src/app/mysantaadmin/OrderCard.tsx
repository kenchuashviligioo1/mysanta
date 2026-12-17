import type { AdminOrder } from "@/lib/admin-orders";
import { EXTRAS, PACKAGES, type ExtraId } from "@/lib/pricing";
import { recheckPayment, togglePaymentStatus } from "./actions";
import AdminVideo from "./AdminVideo";

export const STATUS = {
  PAID: { label: "გადახდილია", style: "bg-emerald-700 text-white" },
  PENDING_PAYMENT: { label: "გადაუხდელი", style: "bg-honey text-fg" },
  FAILED: { label: "ვერ შესრულდა", style: "bg-red text-white" },
  REFUNDED: { label: "დაბრუნებული", style: "bg-muted text-white" },
};

const date = (value?: { toDate(): Date }) =>
  value
    ? new Intl.DateTimeFormat("ka-GE", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Tbilisi",
      }).format(value.toDate())
    : "";

/** შენახული ბმულიდან ვიღებთ ფარდობით მისამართს, რომ ნებისმიერ დომენზე იმუშაოს */
const relative = (url: string) => {
  const u = new URL(url, "http://local");
  return u.pathname + u.search;
};

const whatsapp = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits.length === 9 ? `995${digits}` : digits}`;
};

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="grid grid-cols-[130px_1fr] gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className="whitespace-pre-wrap break-words">{value}</dd>
    </div>
  );
}

export default function OrderCard({ order }: { order: AdminOrder }) {
  const status = STATUS[order.status];
  const extras = (Object.keys(EXTRAS) as ExtraId[])
    .filter((k) => order.extras?.[k])
    .map((k) => EXTRAS[k].label);
  const physical = PACKAGES[order.packageId]?.physical;
  const payment = order.payment;
  const blocker =
    order.status !== "PAID"
      ? "გადახდა დადასტურებული არ არის."
      : !order.email
        ? "ამ შეკვეთას ელფოსტა არ აქვს (ძველი შეკვეთაა)."
        : !order.videoUrl
          ? "ჯერ შეინახე ვიდეოს ბმული."
          : "";
  const notified = date(order.notifiedAt);

  return (
    <details className="card">
      <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-2 p-5 text-sm">
        <strong>{order.orderNumber}</strong>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${status.style}`}
        >
          {status.label}
        </span>
        {order.notifiedAt ? (
          <span className="text-xs text-emerald-700">✉ გაგზავნილია</span>
        ) : (
          order.videoUrl &&
          order.status === "PAID" && (
            <span className="text-xs text-muted">
              ვიდეო მზადაა, არ გაგზავნილა
            </span>
          )
        )}
        {payment?.test && (
          <span className="rounded bg-honey/40 px-1.5 py-0.5 text-xs font-bold text-berry">
            TEST
          </span>
        )}
        {payment?.needsReview && (
          <span className="text-xs font-semibold text-red">
            ⚠ გადასამოწმებელია
          </span>
        )}
        <span>{PACKAGES[order.packageId]?.name}</span>
        <span>
          {order.childName}, {order.childAge} წლის
        </span>
        <span className="ml-auto font-semibold">{order.total} ₾</span>
        <span className="w-full text-xs text-muted">
          {date(order.createdAt)}
        </span>
      </summary>

      <div className="space-y-6 border-t border-line p-5 text-sm">
        <dl className="space-y-2">
          <Row label="მშობელი" value={order.parentName} />
          <Row label="ტელეფონი" value={order.phone} />
          <Row label="ელფოსტა" value={order.email} />
          <Row
            label="ბავშვი"
            value={`${order.childName}, ${order.childAge} წლის`}
          />
          <Row
            label="მეორე ბავშვი"
            value={
              order.secondChildName &&
              `${order.secondChildName}, ${order.secondChildAge} წლის`
            }
          />
          <Row label="ოჯახის წევრები" value={order.familyMembers} />
          <Row label="შექება / საჩუქარი" value={order.message} />
          <Row label="დამატებები" value={extras.join(", ")} />
          {physical && (
            <Row label="მიწოდება" value={`${order.city}, ${order.address}`} />
          )}
        </dl>

        <div>
          <h3 className="font-medium">ფოტოები</h3>
          <div className="mt-3 flex flex-wrap gap-3">
            {order.photoUrls?.map((url, i) => (
              <a
                key={url}
                href={relative(url)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={relative(url)}
                  alt={`ფოტო ${i + 1}`}
                  loading="lazy"
                  className="h-32 w-32 rounded-xl border border-line object-cover"
                />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-medium">გადახდა</h3>
          <dl className="mt-3 space-y-2">
            <Row label="სტატუსი" value={status.label} />
            <Row label="გადახდის დრო" value={date(order.paidAt)} />
            <Row label="ბანკის პასუხი" value={payment?.bankStatus} />
            <Row
              label="მეთოდი"
              value={[payment?.method, payment?.cardType, payment?.maskedPayer]
                .filter(Boolean)
                .join(" · ")}
            />
            <Row label="ტრანზაქცია" value={payment?.transactionId} />
            <Row
              label="უარის მიზეზი"
              value={
                order.status === "FAILED"
                  ? payment?.rejectReason || payment?.codeDescription
                  : null
              }
            />
          </dl>
        </div>

        <AdminVideo
          orderId={order.id}
          videoUrl={order.videoUrl ?? ""}
          blocker={blocker}
          notifiedAt={notified}
          testCode={order.testAccessCode ?? ""}
        />

        <div className="flex flex-wrap gap-3">
          <a
            href={whatsapp(order.phone)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            WhatsApp
          </a>

          <form action={togglePaymentStatus}>
            <input type="hidden" name="orderId" value={order.id} />
            <input
              type="hidden"
              name="nextStatus"
              value={order.status === "PAID" ? "PENDING_PAYMENT" : "PAID"}
            />
            <button type="submit" className="btn-line">
              {order.status === "PAID"
                ? "მონიშნე გადაუხდელად"
                : "მონიშნე გადახდილად"}
            </button>
          </form>

          {order.bogOrderId && (
            <form action={recheckPayment}>
              <input type="hidden" name="orderId" value={order.id} />
              <button type="submit" className="btn-line">
                გადახდის გადამოწმება
              </button>
            </form>
          )}
        </div>
      </div>
    </details>
  );
}
