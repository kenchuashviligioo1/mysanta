import Link from "next/link";

const COLUMNS = [
  { title: "პროდუქტები", links: [{ href: "/packages", label: "პაკეტები" }, { href: "/gift-box", label: "სასაჩუქრე ბოქსი" }, { href: "/order", label: "შეკვეთა" }] },
  { title: "ინფორმაცია", links: [{ href: "/#faq", label: "ხშირი კითხვები" }, { href: "/account/login", label: "კაბინეტი" }] },
];

export default function Footer() {
  return (
    <footer className="bg-berry text-white">
      <div className="wrap grid gap-10 py-14 pb-24 sm:grid-cols-[1.4fr_1fr_1fr] sm:pb-14">
        <div>
          <p className="font-serif text-2xl font-bold">MySanta</p>
          <p className="mt-3 max-w-xs text-sm text-white/70">პერსონალური საახალწლო მილოცვები და საჩუქრები ქართულად.</p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <p className="text-sm font-medium text-honey">{c.title}</p>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              {c.links.map((l) => (
                <li key={l.href}><Link href={l.href} className="hover:text-white">{l.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="wrap py-5 text-xs text-white/60">© {new Date().getFullYear()} MySanta</div>
      </div>
    </footer>
  );
}
