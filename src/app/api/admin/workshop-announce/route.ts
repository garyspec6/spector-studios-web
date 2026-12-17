import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  resendCannotSendFrom,
  sendWorkshopAnnouncement,
  workshopFromAddress,
} from "@/lib/workshop-mail";
import { rejectIfBlocked } from "@/lib/moderation";
import { parseAccountStatus } from "@/lib/account-status";

const MAX_SUBJECT = 120;
const MAX_BODY = 4000;
const MAX_RECIPIENTS = 500;

export type WorkshopAnnounceAudience = "opt_ins" | "members";

type Body = {
  subject?: unknown;
  text?: unknown;
  emails?: unknown;
  audience?: unknown;
};

function normalizeEmails(value: unknown): string[] | null {
  if (value == null) return null;
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function parseAudience(value: unknown): WorkshopAnnounceAudience {
  return value === "members" ? "members" : "opt_ins";
}

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: NextResponse.json({ success: false, error: "Not signed in" }, { status: 401 }) };
  }
  const { data: me } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (!me?.is_admin) {
    return { error: NextResponse.json({ success: false, error: "Admin only" }, { status: 403 }) };
  }
  return { supabase };
}

async function loadOptInEmails(
  supabase: Awaited<ReturnType<typeof createClient>>
): Promise<{ emails: string[]; error?: string }> {
  const { data: rows, error } = await supabase
    .from("workshop_announcement_opt_ins")
    .select("email")
    .eq("opted_in", true);
  if (error) {
    return {
      emails: [],
      error: "Could not load opted in emails. Run docs/workshop-announcement-opt-in-setup.sql (step 32).",
    };
  }
  const emails = [
    ...new Set(
      ((rows || []) as { email: string }[])
        .map((row) => row.email.trim().toLowerCase())
        .filter((email) => email.includes("@"))
    ),
  ];
  return { emails };
}

async function loadMemberEmails(
  supabase: Awaited<ReturnType<typeof createClient>>
): Promise<{ emails: string[]; error?: string }> {
  const { data, error } = await supabase.rpc("get_admin_members", { p_search: null });
  if (error) {
    return {
      emails: [],
      error:
        "Could not load member emails. Run docs/admin-setup.sql and the later member SQL steps that create get_admin_members.",
    };
  }
  const emails = [
    ...new Set(
      ((data || []) as { email?: string | null; account_status?: string | null; is_approved?: boolean }[])
        .filter((row) => parseAccountStatus(row.account_status, row.is_approved) === "approved")
        .map((row) => (row.email || "").trim().toLowerCase())
        .filter((email) => email.includes("@"))
    ),
  ];
  return { emails };
}

/** Counts for the Admin send form. */
export async function GET() {
  const gate = await requireAdmin();
  if ("error" in gate && gate.error) return gate.error;
  const { supabase } = gate as { supabase: Awaited<ReturnType<typeof createClient>> };

  const [optIns, members] = await Promise.all([
    loadOptInEmails(supabase),
    loadMemberEmails(supabase),
  ]);

  return NextResponse.json({
    success: true,
    optIns: optIns.emails.length,
    members: members.emails.length,
    optInsError: optIns.error || null,
    membersError: members.error || null,
  });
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
  const audience = parseAudience(body.audience);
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

  const gate = await requireAdmin();
  if ("error" in gate && gate.error) return gate.error;
  const { supabase } = gate as { supabase: Awaited<ReturnType<typeof createClient>> };

  const loaded =
    audience === "members" ? await loadMemberEmails(supabase) : await loadOptInEmails(supabase);
  if (loaded.error) {
    return NextResponse.json({ success: false, error: loaded.error }, { status: 400 });
  }

  const allowed = new Set(loaded.emails);
  const requested = normalizeEmails(body.emails);
  const recipients = (
    requested ? requested.filter((email) => allowed.has(email)) : [...allowed]
  ).slice(0, MAX_RECIPIENTS);

  if (recipients.length === 0) {
    return NextResponse.json(
      {
        success: false,
        error:
          audience === "members"
            ? "No approved member emails to send to."
            : "No opted in addresses to send to.",
      },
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
    audience,
    from: workshopFromAddress(),
  });
}
