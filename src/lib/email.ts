import "server-only";

/**
 * წერილის გაგზავნა EmailJS-ით (emailjs.com).
 * წერილის დიზაინი EmailJS-ის შაბლონშია, აქედან მხოლოდ ცვლადები იგზავნება:
 * to_email, to_name, child_name, code, login_url, site_name
 */
async function sendTemplate(params: Record<string, string>) {
  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;
  if (!serviceId || !templateId || !publicKey || !privateKey) {
    throw new Error("EMAILJS_SERVICE_ID / TEMPLATE_ID / PUBLIC_KEY / PRIVATE_KEY are missing");
  }

  const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      accessToken: privateKey,
      template_params: params,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`EmailJS failed: ${res.status} ${await res.text()}`);
}

export async function sendVideoReadyEmail(p: { to: string; parentName: string; childName: string; code: string }) {
  const base = (process.env.NEXT_PUBLIC_BASE_URL ?? "https://mysanta.vercel.app").replace(/\/$/, "");
  await sendTemplate({
    to_email: p.to,
    to_name: p.parentName,
    child_name: p.childName,
    code: p.code,
    login_url: `${base}/account/login`,
    site_name: "MySanta",
  });
}
