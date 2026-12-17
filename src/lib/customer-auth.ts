import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./firebase-admin";
import { getOrder, type OrderRecord } from "./orders";
import { takeAttempt } from "./rate-limit";

const COOKIE = "ms_customer";
const DAYS = 30;
// ისეთი სიმბოლოები, რომლებიც ერთმანეთში არ ირევა (0/O, 1/I)
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function secret(): string {
  const s = process.env.PHOTO_LINK_SECRET;
  if (!s || s.length < 32) throw new Error("PHOTO_LINK_SECRET is missing or too short");
  return s;
}

const normalize = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");
const hmac = (data: string) => createHmac("sha256", secret()).update(data).digest("hex");
const hashCode = (orderId: string, code: string) => hmac(`cabinet-code|${orderId}|${normalize(code)}`);
const sameHex = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** ახალი კოდი: ბაზაში მხოლოდ ჰეში ინახება, თვითონ კოდი მეილით მიდის */
export function issueCode(orderId: string): { code: string; hash: string } {
  const raw = Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return { code: `${raw.slice(0, 4)}-${raw.slice(4)}`, hash: hashCode(orderId, raw) };
}

export async function signInWithCode(email: string, code: string): Promise<"ok" | "bad" | "locked"> {
  const attempt = await takeAttempt("customer", 8, 15 * 60_000);
  if (!attempt.allowed) return "locked";

  const snap = await db().collection("orders").where("email", "==", email).get();
  for (const doc of snap.docs) {
    const order = doc.data() as OrderRecord;
    if (order.status !== "PAID" || typeof order.accessCodeHash !== "string") continue;
    if (!sameHex(hashCode(doc.id, code), order.accessCodeHash)) continue;

    await attempt.reset();
    const payload = `${doc.id}.${Date.now() + DAYS * 86400_000}`;
    (await cookies()).set(COOKIE, `${payload}.${hmac(`customer-session|${payload}|${order.accessCodeHash}`)}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: DAYS * 86400,
    });
    return "ok";
  }
  return "bad";
}

export async function signOutCustomer() {
  (await cookies()).delete(COOKIE);
}

/** მიმდინარე კლიენტი; ახალი კოდის გაცემისას ძველი სესიები ავტომატურად უქმდება */
export async function getCustomerOrder(): Promise<{ id: string; order: OrderRecord } | null> {
  const value = (await cookies()).get(COOKIE)?.value;
  const [id, expires, signature = ""] = value?.split(".") ?? [];
  if (!id || !(Number(expires) > Date.now())) return null;

  const order = await getOrder(id);
  if (!order || order.status !== "PAID" || !order.accessCodeHash) return null;
  const expected = hmac(`customer-session|${id}.${expires}|${order.accessCodeHash}`);
  return sameHex(signature, expected) ? { id, order } : null;
}
