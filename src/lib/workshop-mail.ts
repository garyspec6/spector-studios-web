export const WORKSHOP_FROM_DEFAULT =
  "Spector Studios <spectorstudiosproductions@gmail.com>";
export const WORKSHOP_ALERT_DEFAULT = "spectorstudiosproductions@gmail.com";

export function workshopFromAddress(): string {
  return process.env.WORKSHOP_FROM_EMAIL?.trim() || WORKSHOP_FROM_DEFAULT;
}

export function workshopAlertAddress(): string {
  return (
    process.env.WORKSHOP_ALERT_EMAIL?.trim() ||
    process.env.MODERATION_ALERT_EMAIL?.trim() ||
    WORKSHOP_ALERT_DEFAULT
  );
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
    return { sent: false, error: "RESEND_API_KEY is not set" };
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
      reply_to: payload.replyTo || WORKSHOP_ALERT_DEFAULT,
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    return { sent: false, error: detail.slice(0, 400) };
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
  });
}
