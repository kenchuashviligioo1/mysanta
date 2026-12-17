import Link from "next/link";
import { PACKAGE_IDS, PACKAGES } from "@/lib/pricing";

export default function Packages({ home = false }: { home?: boolean }) {
  const Heading = home ? "h2" : "h1";
  return (
    <section className="wrap py-16 md:py-24">
      <Heading className="text-3xl font-bold">{home ? "აირჩიე მილოცვის პაკეტი" : "პაკეტები"}</Heading>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PACKAGE_IDS.map((id) => {
          const p = PACKAGES[id];
          return (
            <article key={id} className={`card flex flex-col p-6 ${p.badge ? "border-red" : ""}`}>
              <div className="min-h-7">
                {p.badge && (
                  <span className="rounded-full bg-green px-3 py-1 text-xs font-medium text-white">{p.badge}</span>
                )}
              </div>
              <h3 className="mt-3 text-lg font-medium">{p.name}</h3>
              <p className="mt-1 text-xs text-muted">{p.type}</p>
              <p className="mt-5 text-3xl font-semibold">{p.price} ₾</p>
              <ul className="mt-6 flex-1 space-y-3 border-t border-line pt-6 text-sm leading-relaxed text-muted">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <Link
                href={`/order?package=${id}`}
                className={`mt-8 ${p.badge ? "btn-primary" : "btn-line"}`}
                aria-label={`არჩევა: ${p.name}`}
              >
                არჩევა
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
