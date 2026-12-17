import type { Quote } from "@/lib/pricing";

export default function OrderSummary({
  quote,
  busyText,
  error,
}: {
  quote: Quote;
  busyText: string;
  error: string;
}) {
  return (
    <aside className="card h-fit p-6 lg:sticky lg:top-24">
      <h3 className="font-medium">შეკვეთის შეჯამება</h3>
      <dl className="mt-5 space-y-3 text-sm">
        {quote.lines.map((l) => (
          <div key={l.id} className="flex justify-between gap-4">
            <dt className="text-muted">{l.label}</dt>
            <dd className="whitespace-nowrap">{l.amount === 0 ? "უფასო" : `${l.amount} ₾`}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5" aria-live="polite">
        <span>ჯამური თანხა</span>
        <span className="text-2xl font-semibold">{quote.total} ₾</span>
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-red">{error}</p>}
      <button type="submit" disabled={busyText !== ""} className="btn-primary mt-6 w-full text-center">
        {busyText || "გადახდაზე გადასვლა (საქართველოს ბანკი)"}
      </button>
    </aside>
  );
}
