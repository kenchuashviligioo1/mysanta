import type { BogReceipt } from "./bog";

export type OrderStatus = "PENDING_PAYMENT" | "PAID" | "FAILED" | "REFUNDED";

/** ბანკის პასუხიდან შეკვეთის ახალი სტატუსის განსაზღვრა */
export function resolveStatus(
  current: OrderStatus,
  total: number,
  receipt: BogReceipt,
): { status: OrderStatus; needsReview: boolean } {
  const key = receipt.order_status.key;
  const units = receipt.purchase_units;

  if (key === "refunded") return { status: "REFUNDED", needsReview: false };
  if (key === "refunded_partially") return { status: current, needsReview: true };
  if (current === "REFUNDED") return { status: current, needsReview: false };

  if (key === "completed") {
    const paid = Number(units?.transfer_amount);
    const amountOk = Math.abs(paid - total) < 0.001 && units?.currency_code === "GEL";
    return amountOk
      ? { status: "PAID", needsReview: false }
      : { status: current, needsReview: true };
  }

  // უკვე გადახდილი შეკვეთა დაგვიანებულმა შეტყობინებამ არ უნდა გააფუჭოს
  if (key === "rejected" && current !== "PAID") return { status: "FAILED", needsReview: false };

  return { status: current, needsReview: false };
}
