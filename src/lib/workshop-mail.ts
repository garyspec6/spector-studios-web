export const WORKSHOP_REPLY_TO = "spectorstudiosproductions@gmail.com";
export const WORKSHOP_FROM_DEFAULT = `Spector Studios <${WORKSHOP_REPLY_TO}>`;

const PUBLIC_MAILBOX_HOSTS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.ca",
  "hotmail.com",
  "outlook.com",
  "live.com",
  "icloud.com",
  "me.com",
  "aol.com",
]);

export function workshopFromAddress(): string {
  return process.env.WORKSHOP_FROM_EMAIL?.trim() || WORKSHOP_FROM_DEFAULT;
}

export function workshopReplyTo(): string {
  return process.env.WORKSHOP_REPLY_TO?.trim() || WORKSHOP_REPLY_TO;
}

export function workshopAlertAddress(): string {
  return (
    process.env.WORKSHOP_ALERT_EMAIL?.trim() ||
    process.env.MODERATION_ALERT_EMAIL?.trim() ||
    WORKSHOP_REPLY_TO
  );
}

function hostFromAddress(from: string): string {
  const angle = from.match(/<([^>]+)>/);
  const email = (angle?.[1] || from).trim().toLowerCase();
  const at = email.lastIndexOf("@");
  return at >= 0 ? email.slice(at + 1) : "";
}

export function resendCannotSendFrom(from: string): string | null {
  const host = hostFromAddress(from);
  if (!host || !PUBLIC_MAILBOX_HOSTS.has(host)) return null;
  return (
    "Resend cannot send from Gmail or other public inboxes. In Resend, add and verify a domain you own, then set WORKSHOP_FROM_EMAIL in Vercel to an address on that domain (for example Spector Studios <hello@yourdomain.com>) and redeploy. Replies still go to spectorstudiosproductions@gmail.com."
  );
}

export function explainResendFailure(detail: string, from: string): string {
  const lower = detail.toLowerCase();
  let parsed = detail;
  try {
    const json = JSON.parse(detail) as { message?: string; name?: string };
    if (json.message) parsed = json.message;
  } catch {
    /* keep raw */
  }
  const text = `${parsed} ${lower}`;
  if (text.includes("not verified") || text.includes("domain is not")) {
    return (
      "Resend rejected the From address because that domain is not verified. Add your domain in Resend, set WORKSHOP_FROM_EMAIL in Vercel to an address on that domain, then redeploy. Replies go to spectorstudiosproductions@gmail.com."
    );
  }
  if (text.includes("only send testing") || text.includes("your own email")) {
    return (
      "Resend is still in test mode, so it will only deliver to the Resend account email. Verify a domain in Resend, then set WORKSHOP_FROM_EMAIL in Vercel to an address on that domain and redeploy."
    );
  }
  if (text.includes("invalid") && (text.includes("api key") || text.includes("token"))) {
    return "RESEND_API_KEY on Vercel is missing or invalid. Add a valid key in Project Settings, Environment Variables, then redeploy.";
  }
  if (resendCannotSendFrom(from)) return resendCannotSendFrom(from) as string;
  const trimmed = parsed.replace(/\s+/g, " ").trim().slice(0, 280);
  return trimmed
    ? `Could not send (${trimmed}). From is ${from}. Verify that domain in Resend.`
    : `Could not send. From is ${from}. Verify that domain in Resend.`;
}

async function sendResendEmail(payload: {
  from: string;
  to: string[];
  subject: string;
  text: string;
  replyTo?: string;
}): Promise<{ sent: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return {
      sent: false,
      error:
        "RESEND_API_KEY is not set on Vercel. Add it in Project Settings, Environment Variables, Production, then redeploy.",
    };
  }
  const blockedFrom = resendCannotSendFrom(payload.from);
  if (blockedFrom) {
    return { sent: false, error: blockedFrom };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: payload.from,
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      reply_to: payload.replyTo || workshopReplyTo(),
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    return { sent: false, error: explainResendFailure(detail, payload.from) };
  }
  return { sent: true };
}

export async function notifyAdminNewWorkshopOptIn(input: {
  email: string;
  source: string | null;
}): Promise<{ sent: boolean; error?: string }> {
  const to = workshopAlertAddress();
  return sendResendEmail({
    from: workshopFromAddress(),
    to: [to],
    subject: "[Spector Studios] New workshop email opt in",
    text: [
      "Someone opted in for workshop announcements.",
      "",
      `Email: ${input.email}`,
      `Source: ${input.source || "workshops"}`,
      "",
      "Review the new opt in at the top of Admin. You can mark it seen and send workshop news from that page.",
    ].join("\n"),
    replyTo: workshopReplyTo(),
  });
}

export async function sendWorkshopAnnouncement(input: {
  to: string;
  subject: string;
  text: string;
}): Promise<{ sent: boolean; error?: string }> {
  return sendResendEmail({
    from: workshopFromAddress(),
    to: [input.to],
    subject: input.subject,
    text: input.text,
    replyTo: workshopReplyTo(),
  });
}
