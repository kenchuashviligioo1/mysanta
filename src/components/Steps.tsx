const STEPS = [
  { title: "აირჩიე პაკეტი", text: "ციფრული ვიდეო ან ვიდეო + ფიზიკური ბოქსი." },
  { title: "შეავსე მონაცემები", text: "ბავშვის სახელი, ასაკი, ფოტო და შენი ელფოსტა." },
  { title: "გადაიხადე ონლაინ", text: "საქართველოს ბანკის დაცულ გვერდზე." },
  { title: "მიიღე კოდი მეილზე", text: "ვიდეო რომ მზად იქნება, კოდი და ბმული მოგივა." },
  { title: "ნახე კაბინეტში", text: "ვიდეოს უყურებ და იწერ პირდაპირ ჩვენს საიტზე." },
];

export default function Steps() {
  return (
    <section className="bg-tint">
      <div className="wrap py-16 md:py-20">
        <h2 className="text-center text-3xl font-bold">როგორ მუშაობს</h2>
        <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((s, i) => (
            <li key={s.title} className="text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red font-serif text-xl font-bold text-white">{i + 1}</span>
              <h3 className="mt-4 font-medium">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-[220px] text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
