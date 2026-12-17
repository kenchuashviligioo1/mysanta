import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getBogReceipt } from "./bog";
import { db } from "./firebase-admin";
import { photoUrl } from "./photo-link";
import { resolveStatus, type OrderStatus } from "./payment-status";
import type { Quote } from "./pricing";
import type { OrderInput } from "./validation";

export interface OrderRecord extends OrderInput {
  orderNumber: string;
  status: OrderStatus;
  total: number;
  currency: "GEL";
  lines: Quote["lines"];
  bogOrderId?: string;
  photoUrls: string[];
  videoUrl?: string;
  accessCodeHash?: string;
}

const isValidId = (id: string) => /^[A-Za-z0-9]{20}$/.test(id);

/** ქმნის შეკვეთას და ატომურად ანიჭებს ნომერს: MS-1001, MS-1002, ... */
export async function createPendingOrder(input: OrderInput, quote: Quote, photos: Buffer[]) {
  const store = db();
  const counterRef = store.collection("counters").doc("orders");
  const orderRef = store.collection("orders").doc();

  const orderNumber = await store.runTransaction(async (tx) => {
    const counter = await tx.get(counterRef);
    const next = ((counter.data()?.last as number | undefined) ?? 1000) + 1;
    const number = `MS-${next}`;
    tx.set(counterRef, { last: next });
    tx.create(orderRef, {
      ...input,
      orderNumber: number,
      status: "PENDING_PAYMENT",
      total: quote.total,
      currency: "GEL",
      lines: quote.lines,
      photoUrls: photos.map((_, i) => photoUrl(orderRef.id, i)),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    // თითო ფოტო ცალკე დოკუმენტში, შეკვეთასთან ერთად ატომურად
    photos.forEach((data, i) => tx.create(orderRef.collection("photos").doc(String(i)), { data }));
    return number;
  });

  return { id: orderRef.id, orderNumber };
}

export async function attachBogOrder(orderId: string, bogOrderId: string) {
  await db().collection("orders").doc(orderId).update({ bogOrderId, updatedAt: FieldValue.serverTimestamp() });
}

/** სატესტო გადახდა (ბანკის გარეშე). მუშაობს მხოლოდ TEST_PAYMENTS=true-ზე და მხოლოდ სატესტო შეკვეთებზე */
export async function createTestPayment(orderId: string) {
  await db().collection("orders").doc(orderId).update({
    payment: { test: true, bankStatus: "test_pending", needsReview: false },
    updatedAt: FieldValue.serverTimestamp(),
  });
}

export async function resolveTestPayment(orderId: string, outcome: "PAID" | "FAILED"): Promise<boolean> {
  if (!isValidId(orderId)) return false;
  const ref = db().collection("orders").doc(orderId);
  return db().runTransaction(async (tx) => {
    const order = (await tx.get(ref)).data() as (OrderRecord & { payment?: { test?: boolean } }) | undefined;
    // რეალური ბანკის შეკვეთა ან უკვე დახურული შეკვეთა ვერასდროს შეიცვლება აქედან
    if (!order || order.bogOrderId || order.payment?.test !== true || order.status !== "PENDING_PAYMENT") return false;
    tx.update(ref, {
      status: outcome,
      payment: { test: true, bankStatus: outcome === "PAID" ? "test_completed" : "test_rejected", needsReview: false },
      ...(outcome === "PAID" ? { paidAt: FieldValue.serverTimestamp() } : {}),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return true;
  });
}

export async function markCreationFailed(orderId: string) {
  await db().collection("orders").doc(orderId).update({ status: "FAILED", updatedAt: FieldValue.serverTimestamp() });
}

export async function getOrder(orderId: string): Promise<OrderRecord | null> {
  if (!isValidId(orderId)) return null;
  const snap = await db().collection("orders").doc(orderId).get();
  return snap.exists ? (snap.data() as OrderRecord) : null;
}

/** სტატუსს ყოველთვის ბანკის API-დან ვიღებთ და არა ბრაუზერის ან callback-ის body-დან */
export async function syncPayment(orderId: string): Promise<OrderRecord | null> {
  const order = await getOrder(orderId);
  if (!order?.bogOrderId) return order;

  const receipt = await getBogReceipt(order.bogOrderId);
  if (receipt.external_order_id !== orderId) throw new Error("BOG receipt does not match order");

  const ref = db().collection("orders").doc(orderId);
  return db().runTransaction(async (tx) => {
    const fresh = (await tx.get(ref)).data() as OrderRecord;
    const { status, needsReview } = resolveStatus(fresh.status, fresh.total, receipt);
    const detail = receipt.payment_detail;

    tx.update(ref, {
      status,
      payment: {
        bankStatus: receipt.order_status.key,
        needsReview,
        rejectReason: receipt.reject_reason ?? null,
        amount: Number(receipt.purchase_units?.transfer_amount ?? 0),
        method: detail?.transfer_method?.key ?? null,
        transactionId: detail?.transaction_id ?? null,
        cardType: detail?.card_type ?? null,
        maskedPayer: detail?.payer_identifier ?? null,
        code: detail?.code ?? null,
        codeDescription: detail?.code_description ?? null,
      },
      ...(status === "PAID" && fresh.status !== "PAID" ? { paidAt: FieldValue.serverTimestamp() } : {}),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return { ...fresh, status };
  });
}
