import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { db } from "./firebase-admin";

/** ცდების შეზღუდვა IP-ის მიხედვით (კოდის გამოცნობისგან დასაცავად) */
export async function takeAttempt(scope: string, max: number, windowMs: number) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const ref = db().collection("rateLimits").doc(createHash("sha256").update(`${scope}|${ip}`).digest("hex"));

  const allowed = await db().runTransaction(async (tx) => {
    const data = (await tx.get(ref)).data() as { count: number; since: number } | undefined;
    const active = !!data && Date.now() - data.since < windowMs;
    if (active && data.count >= max) return false;
    tx.set(ref, active ? { count: data.count + 1, since: data.since } : { count: 1, since: Date.now() });
    return true;
  });
  return { allowed, reset: () => ref.delete() };
}
