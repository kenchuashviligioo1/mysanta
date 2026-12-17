import { getCustomerOrder } from "@/lib/customer-auth";
import { parseVideoUrl } from "@/lib/video-link";

export const dynamic = "force-dynamic";

/** ჩამოტვირთვის ღილაკი: მხოლოდ შესული კლიენტისთვის */
export async function GET() {
  const session = await getCustomerOrder().catch(() => null);
  const source = session?.order.videoUrl ? parseVideoUrl(session.order.videoUrl) : null;
  if (!source) return new Response("Not found", { status: 404 });
  return Response.redirect(source.kind === "drive" ? source.downloadUrl : source.url, 302);
}
