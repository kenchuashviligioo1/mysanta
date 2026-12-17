import type { Metadata } from "next";
import OrderForm from "@/components/OrderForm";
import { PACKAGE_IDS } from "@/lib/pricing";

export const metadata: Metadata = { title: "შეკვეთა — MySanta" };

export default async function OrderPage({ searchParams }: { searchParams: Promise<{ package?: string }> }) {
  const { package: requested } = await searchParams;
  const initial = PACKAGE_IDS.find((id) => id === requested) ?? "box";

  return (
    <main>
      <OrderForm key={initial} initialPackage={initial} />
    </main>
  );
}
