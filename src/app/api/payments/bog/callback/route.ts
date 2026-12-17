import { NextResponse } from "next/server";
import { verifyCallbackSignature } from "@/lib/bog";
import { getOrder, syncPayment } from "@/lib/orders";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const raw = Buffer.from(await request.arrayBuffer());
  const signature = request.headers.get("Callback-Signature");
  const publicKey = process.env.BOG_PUBLIC_KEY;

  if (signature && publicKey && !verifyCallbackSignature(raw, signature, publicKey)) {
    console.warn("BOG callback: invalid signature");
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  let payload: { event?: string; body?: { order_id?: string; external_order_id?: string } };
  try {
    payload = JSON.parse(raw.toString("utf8"));
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const { order_id: bogOrderId, external_order_id: orderId } = payload.body ?? {};
  if (payload.event !== "order_payment" || !bogOrderId || !orderId) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  try {
    const order = await getOrder(orderId);
    // უცნობი ან შეუსაბამო შეკვეთა: ვადასტურებთ მიღებას, მაგრამ არაფერს ვცვლით
    if (!order || order.bogOrderId !== bogOrderId) {
      console.warn("BOG callback: unknown order", orderId);
      return NextResponse.json({ ok: true });
    }
    await syncPayment(orderId);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("BOG callback processing failed", e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
