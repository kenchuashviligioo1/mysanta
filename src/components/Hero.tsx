import Link from "next/link";
import { PACKAGES } from "@/lib/pricing";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-berry text-white">
      {/* ფოტო: public/santa-hero.jpg (ჰორიზონტალური, სასურველია 1920×1000) */}
      <div className="absolute inset-0 -z-20 bg-cover bg-[position:70%_center]" style={{ backgroundImage: "url(/santa-hero.jpg)" }} aria-hidden="true" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-berry via-berry/85 to-berry/25" aria-hidden="true" />

      <div className="wrap py-20 md:py-32">
        <div className="max-w-xl">
          <p className="inline-block rounded-full border border-honey/60 px-4 py-1.5 text-sm text-honey">
            პერსონალური ვიდეო და საჩუქარი ლაპლანდიიდან
          </p>
          <h1 className="mt-7 text-4xl font-bold leading-snug md:text-5xl md:leading-tight lg:text-6xl lg:leading-tight">
            ვიდეო მილოცვა და საჩუქარი <span className="text-honey">სანტასგან</span>
          </h1>
          <p className="mt-6 max-w-md leading-relaxed text-white/85">
            სანტა ბავშვს სახელით მიმართავს, ჯადოსნურ სფეროში მის ფოტოს აჩვენებს და საახალწლო სასაჩუქრე ყუთს უგზავნის.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/packages" className="btn-primary bg-honey text-fg">შეუკვეთე ახლა</Link>
            <Link href="/#sample" className="btn-line border-white/40 text-white hover:border-honey">ნახე ნიმუში</Link>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/75">
            <li>✓ {PACKAGES.mini.price} ₾-დან</li>
            <li>✓ ქართულად, სახელით</li>
            <li>✓ 24–48 საათში</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
