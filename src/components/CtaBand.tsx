import Link from "next/link";

export default function CtaBand() {
  return (
    <section className="bg-red text-white">
      <div className="wrap py-16 text-center">
        <h2 className="text-3xl font-bold leading-snug">გაახარე შენი პატარა სანტას მილოცვით</h2>
        <Link href="/packages" className="btn-primary mt-8 bg-honey text-fg">აირჩიე პაკეტი</Link>
      </div>
    </section>
  );
}
