const ITEMS = [
  { title: "სახელით მიმართვა", text: "სანტა ბავშვს სახელითა და ასაკით მიმართავს." },
  { title: "პირადი დეტალები", text: "ოჯახის წევრები, შექება და მინიშნება საჩუქარზე ვიდეოში ჩაიწერება." },
  { title: "ბავშვის ფოტო", text: "ფოტო ჯადოსნურ სფეროსა და წიგნში გამოჩნდება." },
];

export default function Benefits() {
  return (
    <section className="bg-tint">
      <div className="wrap grid gap-10 py-16 md:grid-cols-[0.8fr_2.2fr] md:items-center md:py-20">
        <h2 className="text-3xl font-bold leading-snug">რა ხდის მილოცვას პირადს?</h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {ITEMS.map((i) => (
            <li key={i.title} className="card p-6">
              <p className="font-medium text-red">✓ {i.title}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{i.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
