import Link from "next/link";

export default function VideoSample() {
  return (
    <section id="sample" className="wrap grid items-center gap-12 py-16 md:grid-cols-[1.1fr_0.9fr] md:py-24">
      <div className="aspect-video overflow-hidden rounded-3xl border-8 border-card bg-berry shadow-xl">
        {/* ვიდეო: public/demo-santa.mp4 */}
        <video src="/demo-santa.mp4" controls playsInline preload="metadata" className="h-full w-full object-contain">
          თქვენი ბრაუზერი ვიდეოს ვერ აჩვენებს.
        </video>
      </div>
      <div>
        <p className="text-sm font-medium text-red">ნიმუში</p>
        <h2 className="mt-3 text-3xl font-bold leading-snug">ვიდეო მილოცვის მაგალითი</h2>
        <p className="mt-4 leading-relaxed text-muted">
          ნახე, როგორ მიმართავს სანტა ბავშვს სახელით და როგორ აჩვენებს მის ფოტოს ჯადოსნურ წიგნში.
        </p>
        <Link href="/packages" className="btn-line mt-8">პაკეტების ნახვა</Link>
      </div>
    </section>
  );
}
