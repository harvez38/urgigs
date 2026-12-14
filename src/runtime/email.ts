// Replacement for Floot's @floot/email: sends through Resend's HTTP API when
// RESEND_API_KEY is set. Without a key, nothing is sent and the call reports why.
type Message = { from: string; to: string | string[]; subject: string; text?: string; html?: string; replyTo?: string };
type Result = { ok: true; id: string } | { ok: false; error: { code: string; message: string } };

export async function sendEmail(message: Message): Promise<Result> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn("Email not sent: RESEND_API_KEY is not set.", message.subject);
    return { ok: false, error: { code: "not_configured", message: "RESEND_API_KEY is not set" } };
  }
  const from = process.env.EMAIL_FROM || message.from;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: Array.isArray(message.to) ? message.to : [message.to],
      subject: message.subject,
      text: message.text,
      html: message.html,
      reply_to: message.replyTo,
    }),
  });
  const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string; name?: string };
  if (!res.ok) return { ok: false, error: { code: body.name ?? String(res.status), message: body.message ?? "Email failed" } };
  return { ok: true, id: body.id ?? "" };
}
