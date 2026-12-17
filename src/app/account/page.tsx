import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCustomerOrder } from "@/lib/customer-auth";
import { parseVideoUrl } from "@/lib/video-link";
import { customerLogout } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ჩემი ვიდეო — MySanta", robots: { index: false, follow: false } };

export default async function AccountPage() {
  const session = await getCustomerOrder().catch(() => null);
  if (!session) redirect("/account/login");

  const { order } = session;
  const source = order.videoUrl ? parseVideoUrl(order.videoUrl) : null;

  return (
    <main className="wrap py-12 md:py-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-red">შეკვეთა {order.orderNumber}</p>
          <h1 className="mt-2 text-3xl font-bold">გამარჯობა, {order.parentName}!</h1>
          <p className="mt-2 text-muted">სანტას პერსონალური ვიდეო: {order.childName}</p>
        </div>
        <form action={customerLogout}>
          <button type="submit" className="btn-line">გასვლა</button>
        </form>
      </div>

      <div className="mx-auto mt-10 max-w-3xl">
        {source ? (
          <>
            <div className="aspect-video overflow-hidden rounded-3xl border-8 border-card bg-berry shadow-xl">
              {source.kind === "drive" ? (
                <iframe src={source.embedUrl} title="სანტას ვიდეო" allow="autoplay; fullscreen" allowFullScreen className="h-full w-full" />
              ) : (
                <video src={source.url} controls playsInline preload="metadata" className="h-full w-full object-contain" />
              )}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              <a href="/account/download" className="btn-primary">ვიდეოს ჩამოტვირთვა</a>
              <p className="text-sm text-muted">ვიდეო შეგიძლიათ შეინახოთ და ნებისმიერ დროს უყუროთ.</p>
            </div>
          </>
        ) : (
          <p className="card p-8 text-center text-muted">ვიდეო მზადდება. ცოტა ხანში აქ გამოჩნდება.</p>
        )}
      </div>
    </main>
  );
}
