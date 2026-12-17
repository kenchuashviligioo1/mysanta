"use client";

import Image from "next/image";
import { useState } from "react";

export default function GiftBoxPhoto() {
  const [missing, setMissing] = useState(false);

  return (
    <div className="card relative aspect-[4/5] w-full overflow-hidden">
      {missing ? (
        <p className="flex h-full items-center justify-center text-sm text-muted">ფოტო მალე დაემატება</p>
      ) : (
        <Image
          src="/gift-box.jpg"
          alt="სანტას სასაჩუქრე ბოქსი"
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
          onError={() => setMissing(true)}
        />
      )}
    </div>
  );
}
