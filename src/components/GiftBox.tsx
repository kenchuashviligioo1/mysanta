import Link from "next/link";
import GiftBoxPhoto from "./GiftBoxPhoto";

const ITEMS = [
  "სასაჩუქრე ყუთი დეკორატიული თივით",
  "A4 ზომის „კეთილი ბავშვების“ სერტიფიკატი ოქროსფერი ბეჭდით",
  "სანტას წერილი წითელი ლუქის ბეჭდით",
  "QR ბარათი ვიდეოს სანახავად",
  "სახელობითი ხის სათამაშო ან მაგნიტი",
  "ტკბილეული და ცხელი შოკოლადი",
];

export default function GiftBox() {
  return (
    <section>
      <div className="wrap grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
        <GiftBoxPhoto />
        <div>
          <h1 className="text-2xl font-semibold">რა დევს სასაჩუქრე ბოქსში</h1>
          <ul className="mt-8 divide-y divide-line">
            {ITEMS.map((item, i) => (
              <li key={item} className="flex gap-5 py-4">
                <span className="text-sm text-red">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-sm leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
          <Link href="/order?package=box" className="btn-primary mt-8">ბოქსის შეკვეთა</Link>
        </div>
      </div>
    </section>
  );
}
