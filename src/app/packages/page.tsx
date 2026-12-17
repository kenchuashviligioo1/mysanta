import type { Metadata } from "next";
import Packages from "@/components/Packages";

export const metadata: Metadata = { title: "პაკეტები — MySanta" };

export default function PackagesPage() {
  return (
    <main>
      <Packages />
    </main>
  );
}
