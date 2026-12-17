import "server-only";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** წერილის გაგზავნა Resend-ით (resend.com) */
async function sendEmail(to: string, subject: string, html: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) throw new Error("RESEND_API_KEY / EMAIL_FROM are missing");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, html, text }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Email failed: ${res.status} ${await res.text()}`);
}

export async function sendVideoReadyEmail(p: { to: string; parentName: string; childName: string; code: string }) {
  const base = (process.env.NEXT_PUBLIC_BASE_URL ?? "https://mysanta.vercel.app").replace(/\/$/, "");
  const link = `${base}/account/login`;
  const subject = `${p.childName}-ის სანტას ვიდეო მზადაა`;

  const html = `<!doctype html><html lang="ka"><body style="margin:0;background:#faf4ea;font-family:Arial,sans-serif;color:#2b1a20">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table width="100%" style="max-width:520px;background:#fff;border-radius:16px;overflow:hidden" cellpadding="0" cellspacing="0">
<tr><td style="background:#4b1122;color:#fff;padding:24px;font-size:24px;font-weight:bold">MySanta</td></tr>
<tr><td style="padding:28px 24px;line-height:1.6;font-size:15px">
<p style="margin:0 0 12px">გამარჯობა, ${esc(p.parentName)}!</p>
<p style="margin:0 0 12px">მადლობა, რომ ჩვენი მომსახურებით ისარგებლეთ. <strong>${esc(p.childName)}-ის პერსონალური ვიდეო მზადაა.</strong></p>
<p style="margin:0 0 8px">ვიდეოს სანახავად და ჩამოსატვირთად შედით კაბინეტში და შეიყვანეთ ეს კოდი:</p>
<p style="margin:16px 0;padding:16px;background:#f3e8d8;border-radius:12px;text-align:center;font-size:28px;letter-spacing:4px;font-weight:bold;color:#7a1c36">${esc(p.code)}</p>
<p style="margin:0 0 20px;text-align:center"><a href="${esc(link)}" style="display:inline-block;background:#7a1c36;color:#fff;text-decoration:none;padding:14px 28px;border-radius:999px;font-weight:bold">კაბინეტში შესვლა</a></p>
<p style="margin:0 0 8px;font-size:13px;color:#6b5a5f">შესასვლელად გამოიყენეთ ეს ელფოსტა (${esc(p.to)}) და ზემოთ მოცემული კოდი.</p>
<p style="margin:0;font-size:13px;color:#6b5a5f">ბმული: ${esc(link)}</p>
</td></tr></table></td></tr></table></body></html>`;

  const text = `გამარჯობა, ${p.parentName}!\n\nმადლობა, რომ ჩვენი მომსახურებით ისარგებლეთ. ${p.childName}-ის პერსონალური ვიდეო მზადაა.\n\nკაბინეტი: ${link}\nელფოსტა: ${p.to}\nკოდი: ${p.code}\n\nMySanta`;
  await sendEmail(p.to, subject, html, text);
}
