"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin, signIn, signOut } from "@/lib/admin-auth";
import { FieldValue } from "firebase-admin/firestore";
import { issueCode } from "@/lib/customer-auth";
import { sendVideoReadyEmail } from "@/lib/email";
import { db } from "@/lib/firebase-admin";
import { getOrder, syncPayment } from "@/lib/orders";
import { EXTRAS, PACKAGES, type ExtraId, type PackageId } from "@/lib/pricing";
import { parseVideoUrl } from "@/lib/video-link";

export async function login(
  _previous: string,
  form: FormData,
): Promise<string> {
  let ok = false;
  try {
    ok = await signIn(
      String(form.get("email") ?? ""),
      String(form.get("password") ?? ""),
    );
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
export async function saveVideo(
  _previous: string,
  form: FormData,
): Promise<string> {
  if (!(await isAdmin())) return "წვდომა არ გაქვთ.";
  const orderId = String(form.get("orderId") ?? "");
  const raw = String(form.get("videoUrl") ?? "").trim();
  if (!isOrderId(orderId)) return "შეკვეთა ვერ მოიძებნა.";

  const ref = db().collection("orders").doc(orderId);
  if (!raw) {
    await ref.update({
      videoUrl: FieldValue.delete(),
      updatedAt: FieldValue.serverTimestamp(),
    });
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
export async function sendNotification(
  _previous: string,
  form: FormData,
): Promise<string> {
  if (!(await isAdmin())) return "წვდომა არ გაქვთ.";
  const orderId = String(form.get("orderId") ?? "");
  const order = await getOrder(orderId);
  if (!order) return "შეკვეთა ვერ მოიძებნა.";
  if (order.status !== "PAID") return "შეკვეთა გადახდილი არ არის.";
  if (!order.email) return "ამ შეკვეთას ელფოსტა არ აქვს.";
  if (!order.videoUrl || !parseVideoUrl(order.videoUrl))
    return "ჯერ შეინახეთ ვიდეოს ბმული.";

  const { code, hash } = issueCode(orderId);
  // სატესტო რეჟიმი: მეილი რეალურად არ იგზავნება, კოდი ადმინის გვერდზე ჩანს
  const testMode = process.env.TEST_EMAILS === "true";
  if (!testMode) {
    try {
      await sendVideoReadyEmail({
        to: order.email,
        parentName: order.parentName,
        childName: order.childName,
        code,
      });
    } catch (e) {
      console.error(e);
      return "მეილი ვერ გაიგზავნა. შეამოწმეთ EMAILJS-ის ცვლადები.";
    }
  }
  await db()
    .collection("orders")
    .doc(orderId)
    .update({
      accessCodeHash: hash,
      testAccessCode: testMode ? code : FieldValue.delete(),
      notifiedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  revalidatePath("/mysantaadmin");
  return testMode
    ? `სატესტო მეილი (რეალურად არ გაიგზავნა). კოდი: ${code}`
    : `მეილი გაიგზავნა: ${order.email}`;
}

export type CreateOrderState = { ok: boolean; message: string };

/** ადმინის მიერ შეკვეთის ხელით დამატება */
export async function createManualOrder(
  _prev: CreateOrderState,
  form: FormData,
): Promise<CreateOrderState> {
  if (!(await isAdmin())) return { ok: false, message: "წვდომა არ გაქვთ." };

  const parentName = String(form.get("parentName") ?? "").trim();
  const phone = String(form.get("phone") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const childName = String(form.get("childName") ?? "").trim();
  const childAge = String(form.get("childAge") ?? "").trim();
  const secondChildName = String(form.get("secondChildName") ?? "").trim();
  const secondChildAge = String(form.get("secondChildAge") ?? "").trim();
  const familyMembers = String(form.get("familyMembers") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();
  const city = String(form.get("city") ?? "").trim();
  const address = String(form.get("address") ?? "").trim();

  const packageId = String(form.get("packageId") ?? "") as PackageId;
  if (!(packageId in PACKAGES)) {
    return { ok: false, message: "აირჩიეთ სწორი პაკეტი." };
  }
  if (!parentName || !phone || !childName || !childAge) {
    return {
      ok: false,
      message:
        "შეავსეთ სავალდებულო ველები (მშობელი, ტელეფონი, ბავშვის სახელი და ასაკი).",
    };
  }

  const extras: Partial<Record<ExtraId, boolean>> = {};
  let autoTotal = PACKAGES[packageId].price;
  for (const key of Object.keys(EXTRAS) as ExtraId[]) {
    if (form.get(`extra_${key}`) === "on") {
      extras[key] = true;
      autoTotal += EXTRAS[key].price;
    }
  }

  const rawTotal = String(form.get("customTotal") ?? "").trim();
  const total =
    rawTotal !== "" && !Number.isNaN(Number(rawTotal))
      ? Number(rawTotal)
      : autoTotal;

  const isPaid = form.get("status") === "PAID";
  const status = isPaid ? "PAID" : "PENDING_PAYMENT";
  const orderNumber = `MS-${Date.now().toString().slice(-6)}`;

  try {
    await db()
      .collection("orders")
      .add({
        orderNumber,
        status,
        packageId,
        extras,
        total,
        parentName,
        phone,
        email: email || null,
        childName,
        childAge,
        secondChildName: secondChildName || null,
        secondChildAge: secondChildAge || null,
        familyMembers: familyMembers || null,
        message: message || null,
        city: city || null,
        address: address || null,
        photoUrls: [],
        payment: {
          method: isPaid ? "MANUAL" : "PENDING",
          bankStatus: isPaid
            ? "ხელით დამატებული (გადახდილი)"
            : "ხელით დამატებული (გადაუხდელი)",
        },
        paidAt: isPaid ? FieldValue.serverTimestamp() : null,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
  } catch (e) {
    console.error(e);
    return { ok: false, message: "შეკვეთის შენახვა ვერ მოხერხდა." };
  }

  revalidatePath("/mysantaadmin");
  return {
    ok: true,
    message: `შეკვეთა ${orderNumber} დაემატა (${isPaid ? "გადახდილია" : "გადაუხდელი"}).`,
  };
}

/** ადმინის მიერ სტატუსის ხელით გადართვა (გადახდილი <-> გადაუხდელი) */
export async function togglePaymentStatus(form: FormData) {
  if (!(await isAdmin())) return;
  const orderId = String(form.get("orderId") ?? "");
  const nextStatus = String(form.get("nextStatus") ?? "");
  if (!isOrderId(orderId)) return;
  if (nextStatus !== "PAID" && nextStatus !== "PENDING_PAYMENT") return;

  const isPaid = nextStatus === "PAID";
  try {
    await db()
      .collection("orders")
      .doc(orderId)
      .update({
        status: nextStatus,
        paidAt: isPaid ? FieldValue.serverTimestamp() : null,
        "payment.method": isPaid ? "MANUAL" : "PENDING",
        "payment.bankStatus": isPaid
          ? "ხელით მონიშნული (გადახდილი)"
          : "ხელით მონიშნული (გადაუხდელი)",
        updatedAt: FieldValue.serverTimestamp(),
      });
  } catch (e) {
    console.error(e);
  }
  revalidatePath("/mysantaadmin");
}
