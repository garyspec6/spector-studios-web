type AlertPayload = {
  reason: "inappropriate" | "unrelated";
  body: string;
  authorEmail: string | null;
  createdAt: string;
};

export async function sendModerationAlert(payload: AlertPayload): Promise<{ sent: boolean; error?: string }> {
  const to = process.env.MODERATION_ALERT_EMAIL?.trim();
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!to) {
    return { sent: false, error: "MODERATION_ALERT_EMAIL is not set" };
  }
  if (!apiKey) {
    return { sent: false, error: "RESEND_API_KEY is not set" };
  }

  const from = process.env.MODERATION_FROM_EMAIL?.trim() || "Spector Studios <onboarding@resend.dev>";
  const excerpt = payload.body.length > 600 ? `${payload.body.slice(0, 600)}…` : payload.body;
  const subject =
    payload.reason === "inappropriate"
      ? "[Spector Studios] Community post held: inappropriate"
      : "[Spector Studios] Community post held: unrelated";

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text: [
        "A community post was filtered and is not visible on the site.",
        "",
        `Reason: ${payload.reason}`,
        `Author: ${payload.authorEmail || "unknown"}`,
        `When: ${payload.createdAt}`,
        "",
        "Post:",
        excerpt,
        "",
        "Review held posts in Admin if the database table is set up.",
      ].join("\n"),
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    return { sent: false, error: detail.slice(0, 400) };
  }
  return { sent: true };
}
