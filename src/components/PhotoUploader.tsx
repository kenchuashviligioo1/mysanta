"use client";

import { useEffect, useState } from "react";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 20 * 1024 * 1024; // გაგზავნამდე ისედაც იკუმშება

export default function PhotoUploader({
  files,
  max,
  onChange,
}: {
  files: File[];
  max: number;
  onChange: (files: File[]) => void;
}) {
  const [error, setError] = useState("");
  const [previews, setPreviews] = useState<string[]>([]);
  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  const add = (list: FileList | null) => {
    const picked = Array.from(list ?? []);
    const valid = picked.filter((f) => TYPES.includes(f.type) && f.size < MAX_BYTES);
    const next = [...files, ...valid];
    if (valid.length < picked.length) setError("დაშვებულია JPG, PNG ან WEBP, თითო 20 MB-მდე.");
    else if (next.length > max) setError(`ამ პაკეტში მაქსიმუმ ${max} ფოტოა.`);
    else setError("");
    onChange(next.slice(0, max));
  };

  return (
    <div>
      <p className="text-sm">
        ბავშვის ფოტო <span className="text-muted">({files.length} / {max})</span>
      </p>
      <p className="mt-1 text-xs text-muted">აირჩიეთ ნათელი ფოტო, სადაც სახე კარგად ჩანს.</p>
      <div className="mt-3 grid grid-cols-4 gap-3">
        {files.map((file, i) => (
          <div key={`${file.name}-${i}`} className="relative aspect-square overflow-hidden rounded-xl border border-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previews[i] || undefined} alt={file.name} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(files.filter((_, j) => j !== i))}
              aria-label={`ფოტოს წაშლა: ${file.name}`}
              className="absolute right-1 top-1 h-7 w-7 rounded-full bg-bg/90 text-sm"
            >
              ✕
            </button>
          </div>
        ))}
        {files.length < max && (
          <label className="flex aspect-square cursor-pointer items-center justify-center rounded-xl border border-dashed border-line text-center text-xs text-muted focus-within:border-green hover:border-green">
            + დამატება
            <input
              type="file"
              accept={TYPES.join(",")}
              multiple={max > 1}
              className="sr-only"
              onChange={(e) => {
                add(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </div>
      {error && <p role="alert" className="mt-2 text-xs text-red">{error}</p>}
    </div>
  );
}
