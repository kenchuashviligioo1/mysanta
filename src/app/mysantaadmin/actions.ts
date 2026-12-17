"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin, signIn, signOut } from "@/lib/admin-auth";
import { FieldValue } from "firebase-admin/firestore";
import { issueCode } from "@/lib/customer-auth";
import { sendVideoReadyEmail } from "@/lib/email";
import { db } from "@/lib/firebase-admin";
import { getOrder, syncPayment } from "@/lib/orders";
import { parseVideoUrl } from "@/lib/video-link";

export async function login(_previous: string, form: FormData): Promise<string> {
  let ok = false;
  try {
    ok = await signIn(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
  } catch (e) {
    console.error(e);
    return "შესვლა ვერ მოხერხდა. შეამოწმეთ სერვერის პარამეტრები.";
  }
  if (!ok) return "მეილი ან პაროლი არასწორია.";
  redirect("/mysantaadmin");
}

export async function logout() {
  await signOut();
  redirect("/mysantaadmin");
}

/** ბანკს თავიდან ეკითხება გადახდის სტატუსს */
export async function recheckPayment(form: FormData) {
  // server action ცალკე endpoint-ია, ამიტომ უფლება აქაც მოწმდება
  if (!(await isAdmin())) return;
  try {
    await syncPayment(String(form.get("orderId")));
  } catch (e) {
    console.error(e);
  }
  revalidatePath("/mysantaadmin");
}

const isOrderId = (id: string) => /^[A-Za-z0-9]{20}$/.test(id);

/** ვიდეოს ბმულის შენახვა (Google Drive ან პირდაპირი .mp4) */
export async function saveVideo(_previous: string, form: FormData): Promise<string> {
  if (!(await isAdmin())) return "წვდომა არ გაქვთ.";
  const orderId = String(form.get("orderId") ?? "");
  const raw = String(form.get("videoUrl") ?? "").trim();
  if (!isOrderId(orderId)) return "შეკვეთა ვერ მოიძებნა.";

  const ref = db().collection("orders").doc(orderId);
  if (!raw) {
    await ref.update({ videoUrl: FieldValue.delete(), updatedAt: FieldValue.serverTimestamp() });
    revalidatePath("/mysantaadmin");
    return "ბმული წაიშალა.";
  }
  if (!parseVideoUrl(raw)) {
    return "ბმული არასწორია. ჩასვით Google Drive-ის ფაილის ბმული (არა საქაღალდის) ან პირდაპირი .mp4 ბმული.";
  }
  await ref.update({ videoUrl: raw, updatedAt: FieldValue.serverTimestamp() });
  revalidatePath("/mysantaadmin");
  return "ბმული შენახულია.";
}

/** დადასტურება: ახალი კოდი + მეილი კლიენტს */
export async function sendNotification(_previous: string, form: FormData): Promise<string> {
  if (!(await isAdmin())) return "წვდომა არ გაქვთ.";
  const orderId = String(form.get("orderId") ?? "");
  const order = await getOrder(orderId);
  if (!order) return "შეკვეთა ვერ მოიძებნა.";
  if (order.status !== "PAID") return "შეკვეთა გადახდილი არ არის.";
  if (!order.email) return "ამ შეკვეთას ელფოსტა არ აქვს.";
  if (!order.videoUrl || !parseVideoUrl(order.videoUrl)) return "ჯერ შეინახეთ ვიდეოს ბმული.";

  const { code, hash } = issueCode(orderId);
  // სატესტო რეჟიმი: მეილი რეალურად არ იგზავნება, კოდი ადმინის გვერდზე ჩანს
  const testMode = process.env.TEST_EMAILS === "true";
  if (!testMode) {
    try {
      await sendVideoReadyEmail({ to: order.email, parentName: order.parentName, childName: order.childName, code });
    } catch (e) {
      console.error(e);
      return "მეილი ვერ გაიგზავნა. შეამოწმეთ EMAILJS-ის ცვლადები.";
    }
  }
  await db().collection("orders").doc(orderId).update({
    accessCodeHash: hash,
    testAccessCode: testMode ? code : FieldValue.delete(),
    notifiedAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  revalidatePath("/mysantaadmin");
  return testMode ? `სატესტო მეილი (რეალურად არ გაიგზავნა). კოდი: ${code}` : `მეილი გაიგზავნა: ${order.email}`;
}
