import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./firebase-admin";

const COOKIE = "ms_admin";
const HOURS = 12;

function sign(payload: string): string {
  const secret = process.env.PHOTO_LINK_SECRET;
  if (!secret || secret.length < 32)
    throw new Error("PHOTO_LINK_SECRET is missing or too short");
  return createHmac("sha256", secret)
    .update(`admin-session|${payload}`)
    .digest("hex");
}

/** ადმინია ის, ვისი UID-იც დოკუმენტად წერია Firestore-ის admins კოლექციაში */
async function hasAdminRole(uid: string): Promise<boolean> {
  return (await db().collection("admins").doc(uid).get()).exists;
}

/** მეილს და პაროლს ამოწმებს Firebase Authentication */
export async function signIn(
  email: string,
  password: string,
): Promise<boolean> {
  const apiKey =
    process.env.FIREBASE_WEB_API_KEY ||
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) throw new Error("FIREBASE_WEB_API_KEY is missing");

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim(),
        password,
        returnSecureToken: true,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    },
  );
  if (!res.ok) {
    console.warn("Admin sign-in rejected:", await res.text());
    return false;
  }

  const { localId: uid } = (await res.json()) as { localId: string };
  if (!(await hasAdminRole(uid))) {
    console.warn(`User ${uid} is not in the admins collection`);
    return false;
  }

  const payload = `${uid}.${Date.now() + HOURS * 3600_000}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: HOURS * 3600,
  });
  return true;
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [uid, expires, signature = ""] = value.split(".");
  if (!uid || !(Number(expires) > Date.now())) return false;

  const expected = Buffer.from(sign(`${uid}.${expires}`));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected))
    return false;

  // admins-იდან წაშლისთანავე წვდომა უქმდება
  return hasAdminRole(uid);
}
