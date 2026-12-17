import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

function sign(orderId: string, index: number): string {
  const secret = process.env.PHOTO_LINK_SECRET;
  if (!secret || secret.length < 32) throw new Error("PHOTO_LINK_SECRET is missing or too short");
  return createHmac("sha256", secret).update(`${orderId}/${index}`).digest("hex");
}

export function photoUrl(orderId: string, index: number): string {
  const base = (process.env.NEXT_PUBLIC_BASE_URL ?? "").replace(/\/$/, "");
  return `${base}/api/photos/${orderId}/${index}?key=${sign(orderId, index)}`;
}

export function isValidPhotoKey(orderId: string, index: number, key: string): boolean {
  const expected = Buffer.from(sign(orderId, index));
  const given = Buffer.from(key);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
