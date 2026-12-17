const QUESTIONS = [
  { q: "რამდენ ხანში მივიღებ ვიდეოს?", a: "ვიდეო 24–48 საათში მზადდება. ციფრულ პაკეტებზე შეგიძლიათ დაამატოთ ექსპრეს დამზადება 6 საათში (+15 ₾)." },
  { q: "როგორ ვნახო და გადმოვწერო ვიდეო?", a: "ვიდეოს მზადყოფნისას მეილზე მოგივათ ბმული და პირადი კოდი. კაბინეტში ელფოსტითა და კოდით შეხვალთ, ვიდეოს იქვე ნახავთ და ცალკე ღილაკით ჩამოტვირთავთ." },
  { q: "რომელ ელფოსტაზე მოვა კოდი?", a: "იმაზე, რომელსაც შეკვეთისას მიუთითებთ. თუ წერილი არ ჩანს, შეამოწმეთ სპამის საქაღალდე." },
  { q: "როგორ მივიღებ ბოქსს და რა ღირს მიწოდება?", a: "ბოქსს კურიერი 2–3 სამუშაო დღეში მოგიტანთ. „სანტას ბოქსზე“ თბილისში 5 ₾, რეგიონებში 8 ₾. „სამეფო ზღაპარზე“ თბილისში უფასოა, რეგიონებში 8 ₾." },
  { q: "როგორი ფოტო ავტვირთო?", a: "ნათელი ფოტო, სადაც ბავშვის სახე კარგად ჩანს. მიიღება JPG, PNG და WEBP ფორმატები." },
  { q: "შეიძლება ვიდეოში ორი ბავშვი იყოს?", a: "დიახ, „მინი“ და „ჯადოსნურ“ პაკეტებზე შეგიძლიათ დაამატოთ მეორე ბავშვი (+10 ₾)." },
  { q: "როგორ ხდება გადახდა?", a: "ონლაინ, საქართველოს ბანკის დაცულ გვერდზე: VISA, MasterCard, AmEx, Apple Pay ან Google Pay." },
  { q: "რისთვის გამოიყენება ბავშვის ფოტო?", a: "ფოტო და მონაცემები გამოიყენება მხოლოდ თქვენი შეკვეთის შესასრულებლად." },
];

export default function Faq() {
  return (
    <section id="faq" className="wrap grid gap-10 py-16 md:grid-cols-[0.8fr_2.2fr] md:py-24">
      <h2 className="text-3xl font-bold leading-snug">ხშირად დასმული კითხვები</h2>
      <div className="divide-y divide-line border-y border-line">
        {QUESTIONS.map((item) => (
          <details key={item.q} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium [&::-webkit-details-marker]:hidden">
              {item.q}
              <span className="text-2xl leading-none text-red transition-transform group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p className="pb-5 text-sm leading-relaxed text-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
