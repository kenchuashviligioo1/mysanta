import type { Metadata } from "next";
import { redirect } from "next/navigation";
import CabinetLogin from "@/components/CabinetLogin";
import { getCustomerOrder } from "@/lib/customer-auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "კაბინეტი — MySanta", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getCustomerOrder().catch(() => null)) redirect("/account");
  return (
    <main className="wrap flex min-h-[70vh] items-center py-16">
      <CabinetLogin />
    </main>
  );
}
