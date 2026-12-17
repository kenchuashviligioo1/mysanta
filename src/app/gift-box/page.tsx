import type { Metadata } from "next";
import GiftBox from "@/components/GiftBox";

export const metadata: Metadata = { title: "სასაჩუქრე ბოქსი — MySanta" };

export default function GiftBoxPage() {
  return (
    <main>
      <GiftBox />
    </main>
  );
}
