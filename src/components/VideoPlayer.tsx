"use client";

import { useEffect, useRef, useState } from "react";

export default function VideoPlayer() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    // შეცდომა შეიძლება ჰიდრაციამდე მოხდეს
    if (ref.current?.error || ref.current?.networkState === 3) setMissing(true);
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => setMissing(true));
    else video.pause();
  };

  return (
    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-b-3xl rounded-t-[160px] border-8 border-bg bg-tint shadow-2xl">
      <video
        ref={ref}
        src="/demo-santa.mp4"
        className="h-full w-full object-cover"
        playsInline
        preload="metadata"
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setMissing(true)}
      />
      {missing ? (
        <p className="absolute inset-0 flex items-center justify-center bg-tint px-8 text-center text-sm text-green">
          სადემონსტრაციო ვიდეო მალე დაემატება
        </p>
      ) : (
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "ვიდეოს შეჩერება" : "ვიდეოს ჩართვა"}
          className="absolute bottom-4 right-4 flex h-12 w-12 items-center justify-center rounded-full border border-line bg-bg/80 text-fg"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            {playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M4 2.5v11l9-5.5z" />}
          </svg>
        </button>
      )}
    </div>
  );
}
