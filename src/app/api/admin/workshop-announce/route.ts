import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  resendCannotSendFrom,
  sendWorkshopAnnouncement,
  workshopFromAddress,
} from "@/lib/workshop-mail";
import { rejectIfBlocked } from "@/lib/moderation";

const MAX_SUBJECT = 120;
const MAX_BODY = 4000;
const MAX_RECIPIENTS = 200;

type Body = {
  subject?: unknown;
  text?: unknown;
  emails?: unknown;
};

function normalizeEmails(value: unknown): string[] | null {
  if (value == null) return null;
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ success: false, error: "Could not read that request." }, { status: 400 });
  }

  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!subject || subject.length > MAX_SUBJECT) {
    return NextResponse.json(
      { success: false, error: `Subject must be 1 to ${MAX_SUBJECT} characters.` },
      { status: 400 }
    );
  }
  if (!text || text.length > MAX_BODY) {
    return NextResponse.json(
      { success: false, error: `Message must be 1 to ${MAX_BODY} characters.` },
      { status: 400 }
    );
  }
  const blocked = rejectIfBlocked(subject) || rejectIfBlocked(text);
  if (blocked) {
    return NextResponse.json({ success: false, error: blocked }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Not signed in" }, { status: 401 });
  }
  const { data: me } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (!me?.is_admin) {
    return NextResponse.json({ success: false, error: "Admin only" }, { status: 403 });
  }

  const { data: rows, error } = await supabase
    .from("workshop_announcement_opt_ins")
    .select("email")
    .eq("opted_in", true);
  if (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Could not load opted in emails. Run docs/workshop-announcement-opt-in-setup.sql (step 32).",
      },
      { status: 400 }
    );
  }

  const optedIn = new Set(
    ((rows || []) as { email: string }[]).map((row) => row.email.trim().toLowerCase()).filter(Boolean)
  );
  const requested = normalizeEmails(body.emails);
  const recipients = (requested ? requested.filter((email) => optedIn.has(email)) : [...optedIn]).slice(
    0,
    MAX_RECIPIENTS
  );
  if (recipients.length === 0) {
    return NextResponse.json(
      { success: false, error: "No opted in addresses to send to." },
      { status: 400 }
    );
  }

  if (!process.env.RESEND_API_KEY?.trim()) {
    return NextResponse.json(
      {
        success: false,
        error:
          "RESEND_API_KEY is not set on Vercel. Add it in Project Settings, Environment Variables, Production, then redeploy.",
      },
      { status: 503 }
    );
  }

  const from = workshopFromAddress();
  const fromBlocked = resendCannotSendFrom(from);
  if (fromBlocked) {
    return NextResponse.json({ success: false, error: fromBlocked }, { status: 503 });
  }

  let sent = 0;
  const failures: string[] = [];
  for (const email of recipients) {
    const result = await sendWorkshopAnnouncement({ to: email, subject, text });
    if (result.sent) sent += 1;
    else failures.push(result.error || email);
  }

  if (sent === 0) {
    return NextResponse.json(
      {
        success: false,
        error: failures[0] || `Could not send. From address is ${from}.`,
      },
      { status: 400 }
    );
  }

  return NextResponse.json({
    success: true,
    sent,
    failed: failures.length,
    from: workshopFromAddress(),
  });
}
