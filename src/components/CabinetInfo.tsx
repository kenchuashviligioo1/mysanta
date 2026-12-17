import Link from "next/link";

export default function CabinetInfo() {
  return (
    <section className="bg-berry text-white">
      <div className="wrap grid gap-10 py-16 md:grid-cols-[0.9fr_2.1fr] md:items-center md:py-20">
        <div>
          <h2 className="text-3xl font-bold leading-snug">შენი პირადი კაბინეტი</h2>
          <p className="mt-4 text-sm leading-relaxed text-white/80">მზა მილოცვას კაბინეტში იპოვი.</p>
          <Link href="/account/login" className="btn-primary mt-6 bg-honey text-fg">კაბინეტში შესვლა</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-bg p-6 text-fg">
            <h3 className="font-medium">კოდი მეილზე</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">ვიდეოს მზადყოფნისას მეილზე მოგივა ბმული და პირადი კოდი.</p>
          </div>
          <div className="rounded-2xl bg-bg p-6 text-fg">
            <h3 className="font-medium">ნახვა და ჩამოტვირთვა</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">კოდის შეყვანისთანავე ვიდეოს ნახავ და ცალკე ღილაკით გადმოწერ.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
