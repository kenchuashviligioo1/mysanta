import type { Metadata } from "next";
import OrderResult from "@/components/OrderResult";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "შეკვეთის სტატუსი — MySanta", robots: { index: false } };

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  return <OrderResult orderId={order} intent="success" />;
}
