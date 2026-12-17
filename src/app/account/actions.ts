"use server";

import { redirect } from "next/navigation";
import { signInWithCode, signOutCustomer } from "@/lib/customer-auth";

export async function customerLogin(_previous: string, form: FormData): Promise<string> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const code = String(form.get("code") ?? "");
  if (!email || !code.trim()) return "შეავსეთ ორივე ველი.";

  let result: Awaited<ReturnType<typeof signInWithCode>>;
  try {
    result = await signInWithCode(email, code);
  } catch (e) {
    console.error(e);
    return "შესვლა ახლა ვერ მოხერხდა. სცადეთ მოგვიანებით.";
  }
  if (result === "locked") return "ძალიან ბევრი არასწორი ცდა. სცადეთ 15 წუთის შემდეგ.";
  if (result === "bad") return "ელფოსტა ან კოდი არასწორია.";
  redirect("/account");
}

export async function customerLogout() {
  await signOutCustomer();
  redirect("/account/login");
}
