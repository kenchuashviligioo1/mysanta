"use server";

import { notFound, redirect } from "next/navigation";
import { resolveTestPayment } from "@/lib/orders";

export async function finishTestPayment(formData: FormData) {
  if (process.env.TEST_PAYMENTS !== "true") notFound();
  const orderId = String(formData.get("order") ?? "");
  const outcome = formData.get("outcome") === "PAID" ? "PAID" : "FAILED";
  const ok = await resolveTestPayment(orderId, outcome);
  if (!ok) notFound();
  redirect(`/order/${outcome === "PAID" ? "success" : "fail"}?order=${orderId}`);
}
