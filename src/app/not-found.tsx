import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap flex min-h-[70vh] flex-col items-center justify-center text-center">
      <h1 className="text-2xl font-semibold">გვერდი ვერ მოიძებნა</h1>
      <Link href="/" className="btn-line mt-8">მთავარზე დაბრუნება</Link>
    </main>
  );
}
