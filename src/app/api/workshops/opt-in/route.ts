import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";
import { notifyAdminNewWorkshopOptIn } from "@/lib/workshop-mail";

type Body = {
  email?: unknown;
  optIn?: unknown;
  source?: unknown;
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ success: false, error: "Could not read that request." }, { status: 400 });
  }
  if (body.optIn !== true) {
    return NextResponse.json(
      { success: false, error: "Check the box to opt in. We will not add you otherwise." },
      { status: 400 }
    );
  }
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!email || !email.includes("@")) {
    return NextResponse.json({ success: false, error: "Enter a valid email." }, { status: 400 });
  }
  const source = typeof body.source === "string" ? body.source.trim() : "workshops";

  try {
    const supabase = createClient(supabaseUrl(), supabaseAnonKey(), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.rpc("submit_workshop_announcement_opt_in", {
      p_email: email,
      p_opt_in: true,
      p_source: source || "workshops",
    });
    if (error) {
      return NextResponse.json(
        { success: false, error: "Could not save your opt in. Please try again shortly." },
        { status: 400 }
      );
    }
    const result = data as { success?: boolean; error?: string } | null;
    if (result && result.success === false) {
      return NextResponse.json(
        { success: false, error: result.error || "Could not save your opt in." },
        { status: 400 }
      );
    }
  } catch {
    return NextResponse.json(
      { success: false, error: "Could not save your opt in. Please try again shortly." },
      { status: 400 }
    );
  }

  try {
    await notifyAdminNewWorkshopOptIn({ email: email.toLowerCase(), source: source || null });
  } catch (err) {
    console.warn("[workshop-opt-in] admin alert failed", err instanceof Error ? err.message : "unknown");
  }

  return NextResponse.json({ success: true });
}
