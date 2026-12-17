/** მოტივტივე კავშირის ღილაკი; ნომრის გარეშე არ ჩანს */
export default function WhatsAppButton() {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
  if (!phone) return null;

  return (
    <a
      href={`https://wa.me/${phone}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="მოგვწერეთ WhatsApp-ზე"
      className="fixed bottom-4 right-4 z-30 flex h-12 items-center gap-2 rounded-full bg-green px-5 text-sm font-semibold text-white shadow-lg"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M21 12a9 9 0 0 1-13.2 8L3 21l1.2-4.6A9 9 0 1 1 21 12Z" strokeLinejoin="round" />
      </svg>
      მოგვწერეთ
    </a>
  );
}
