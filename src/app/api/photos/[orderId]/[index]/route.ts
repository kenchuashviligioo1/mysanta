import { db } from "@/lib/firebase-admin";
import { isValidPhotoKey } from "@/lib/photo-link";

export const runtime = "nodejs";

const notFound = () => new Response("Not found", { status: 404 });

export async function GET(request: Request, context: { params: Promise<{ orderId: string; index: string }> }) {
  const { orderId, index } = await context.params;
  const key = new URL(request.url).searchParams.get("key") ?? "";
  if (!/^[A-Za-z0-9]{20}$/.test(orderId) || !/^[0-3]$/.test(index)) return notFound();
  if (!isValidPhotoKey(orderId, Number(index), key)) return notFound();

  const snap = await db().collection("orders").doc(orderId).collection("photos").doc(index).get();
  const data = snap.data()?.data as Buffer | undefined;
  if (!data) return notFound();

  return new Response(new Uint8Array(data), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, no-store" },
  });
}
