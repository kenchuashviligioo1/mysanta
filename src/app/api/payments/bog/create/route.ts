import { NextResponse } from "next/server";
import { createBogOrder } from "@/lib/bog";
import { attachBogOrder, createPendingOrder, createTestPayment, markCreationFailed } from "@/lib/orders";
import { calculateQuote, PACKAGES } from "@/lib/pricing";
import { readPhotos, validateOrder } from "@/lib/validation";

export const runtime = "nodejs";

const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  let body: unknown = null;
  try {
    body = JSON.parse(String(form?.get("order")));
  } catch {}
  const result = validateOrder(body);
  if (!form || !result.ok) return error(result.ok ? "არასწორი მოთხოვნა." : result.error, 400);

  const files = await readPhotos(form.getAll("photos"), PACKAGES[result.data.packageId].maxPhotos);
  if (!files.ok) return error(files.error, 400);

  // თანხა ითვლება მხოლოდ სერვერზე
  const input = result.data;
  const quote = calculateQuote(input.packageId, input.extras, input.zone);
  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL ?? "").replace(/\/$/, "");

  let orderId: string | null = null;
  try {
    const order = await createPendingOrder(input, quote, files.photos);
    orderId = order.id;

    // სატესტო რეჟიმი: ბანკს არ ვუკავშირდებით
    if (process.env.TEST_PAYMENTS === "true") {
      await createTestPayment(order.id);
      return NextResponse.json({ redirectUrl: `/order/test-pay?order=${order.id}`, orderNumber: order.orderNumber });
    }

    const { bogOrderId, redirectUrl } = await createBogOrder({
      externalOrderId: order.id,
      total: quote.total,
      basket: quote.lines
        .filter((l) => l.amount > 0)
        .map((l) => ({ productId: l.id, description: l.label, amount: l.amount })),
      successUrl: `${baseUrl}/order/success?order=${order.id}`,
      failUrl: `${baseUrl}/order/fail?order=${order.id}`,
    });

    await attachBogOrder(order.id, bogOrderId);
    return NextResponse.json({ redirectUrl, orderNumber: order.orderNumber });
  } catch (e) {
    console.error("Payment creation failed", e);
    if (orderId) await markCreationFailed(orderId).catch(console.error);
    return error("გადახდის დაწყება ვერ მოხერხდა. სცადეთ ცოტა ხანში.", 502);
  }
}
