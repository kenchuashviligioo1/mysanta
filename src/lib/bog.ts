import "server-only";
import { createPublicKey, randomUUID, verify } from "node:crypto";

// დოკუმენტაცია: https://api.bog.ge/docs/payments/introduction
const TOKEN_URL = "https://oauth2.bog.ge/auth/realms/bog/protocol/openid-connect/token";
const API_URL = "https://api.bog.ge/payments/v1";

let cached: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cached && Date.now() < cached.expiresAt) return cached.token;

  const id = process.env.BOG_CLIENT_ID;
  const secret = process.env.BOG_CLIENT_SECRET;
  if (!id || !secret) throw new Error("BOG_CLIENT_ID / BOG_CLIENT_SECRET are missing");

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`BOG auth failed: ${res.status}`);

  const data = (await res.json()) as { access_token: string; expires_in?: number };
  // ვადის გასვლამდე 30 წამით ადრე ვაახლებთ
  cached = { token: data.access_token, expiresAt: Date.now() + ((data.expires_in ?? 60) - 30) * 1000 };
  return data.access_token;
}

export interface CreateBogOrderParams {
  externalOrderId: string;
  total: number;
  basket: { productId: string; description: string; amount: number }[];
  successUrl: string;
  failUrl: string;
}

export async function createBogOrder(p: CreateBogOrderParams) {
  const callbackUrl = process.env.BOG_CALLBACK_URL;
  if (!callbackUrl) throw new Error("BOG_CALLBACK_URL is missing");

  const res = await fetch(`${API_URL}/ecommerce/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${await getAccessToken()}`,
      "Content-Type": "application/json",
      "Accept-Language": "ka",
      "Idempotency-Key": randomUUID(),
      Theme: "light",
    },
    body: JSON.stringify({
      callback_url: callbackUrl,
      external_order_id: p.externalOrderId,
      capture: "automatic",
      ttl: 30,
      // მეთოდები ჩართული უნდა იყოს თქვენს ბიზნეს-ანგარიშზე
      payment_method: ["card", "google_pay", "apple_pay"],
      purchase_units: {
        currency: "GEL",
        total_amount: p.total,
        basket: p.basket.map((item) => ({
          product_id: item.productId,
          description: item.description,
          quantity: 1,
          unit_price: item.amount,
        })),
      },
      redirect_urls: { success: p.successUrl, fail: p.failUrl },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`BOG create order failed: ${res.status} ${await res.text()}`);

  const data = (await res.json()) as { id: string; _links?: { redirect?: { href?: string } } };
  const redirectUrl = data._links?.redirect?.href;
  if (!data.id || !redirectUrl) throw new Error("BOG response has no redirect link");
  return { bogOrderId: data.id, redirectUrl };
}

export interface BogReceipt {
  order_id: string;
  external_order_id?: string;
  order_status: { key: string; value?: string };
  reject_reason?: string | null;
  purchase_units?: { request_amount?: string | number; transfer_amount?: string | number; currency_code?: string };
  payment_detail?: {
    transfer_method?: { key?: string };
    transaction_id?: string;
    card_type?: string;
    payer_identifier?: string;
    code?: string;
    code_description?: string;
  };
}

export async function getBogReceipt(bogOrderId: string): Promise<BogReceipt> {
  const res = await fetch(`${API_URL}/receipt/${encodeURIComponent(bogOrderId)}`, {
    headers: { Authorization: `Bearer ${await getAccessToken()}` },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`BOG receipt failed: ${res.status}`);
  return (await res.json()) as BogReceipt;
}

/** SHA256withRSA, ხელმოწერა მოწმდება ნედლ (გაუპარსავ) body-ზე */
export function verifyCallbackSignature(rawBody: Buffer, signature: string, publicKey: string): boolean {
  let pem = publicKey.replace(/\\n/g, "\n").trim();
  if (!pem.includes("BEGIN PUBLIC KEY")) {
    pem = `-----BEGIN PUBLIC KEY-----\n${pem.match(/.{1,64}/g)?.join("\n")}\n-----END PUBLIC KEY-----`;
  }
  try {
    return verify("RSA-SHA256", rawBody, createPublicKey(pem), Buffer.from(signature, "base64"));
  } catch (error) {
    console.error("BOG signature check error", error);
    return false;
  }
}
