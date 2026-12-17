import { MAX_PHOTO_BYTES } from "./photo-rules";

/** ამცირებს ფოტოს და აქცევს JPEG-ად, სანამ ლიმიტში არ ჩაეტევა */
export async function compressPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    for (const [side, quality] of [[1600, 0.85], [1600, 0.72], [1280, 0.72], [1024, 0.65], [800, 0.6]]) {
      const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) break;
      ctx.fillStyle = "#fff"; // გამჭვირვალე PNG შავი რომ არ გახდეს
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
      if (blob && blob.size <= MAX_PHOTO_BYTES) return blob;
    }
    throw new Error("Photo is too large to compress");
  } finally {
    bitmap.close();
  }
}
