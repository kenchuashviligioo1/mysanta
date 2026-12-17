const ITEMS = [
  { title: "ქართულად", text: "სანტა ბავშვს სახელით მიმართავს" },
  { title: "24 - 48 საათში", text: "მზა ვიდეო ელ.ფოსტა-ზე მოგივა" },
  { title: "ონლაინ გადახდა", text: "საქართველოს ბანკის დაცულ გვერდზე" },
];

export default function Highlights() {
  return (
    <section className="wrap py-10">
      <ul className="grid gap-6 text-center sm:grid-cols-3">
        {ITEMS.map((item) => (
          <li key={item.title}>
            <p className="font-serif text-2xl font-bold text-red">
              {item.title}
            </p>
            <p className="mt-1 text-sm text-muted">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
