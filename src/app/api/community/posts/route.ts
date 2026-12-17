import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  blockedLanguageMessage,
  isBlockedLanguageError,
  memberTextIsBlocked,
  moderateCommunityPost,
} from "@/lib/moderation";
import { isSetupGap } from "@/lib/supabase/missing";

const MAX_LEN = 2000;

export async function GET() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("community_posts")
      .select("id,author_id,author_email,body,created_at")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      return NextResponse.json({ posts: [] });
    }
    const posts = ((data || []) as {
      id: string;
      author_id: string | null;
      author_email: string | null;
      body: string;
      created_at: string;
    }[]).filter((row) => !memberTextIsBlocked(row.body));
    return NextResponse.json({ posts });
  } catch {
    return NextResponse.json({ posts: [] });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Log in to post." }, { status: 401 });
    }

    const allowed = await supabase.rpc("member_can_use_account");
    if (!allowed.error && allowed.data === false) {
      return NextResponse.json(
        { error: "This account cannot post. See your account status." },
        { status: 403 }
      );
    }

    const json = (await request.json()) as { body?: unknown };
    const body = typeof json.body === "string" ? json.body.trim() : "";
    if (!body || body.length > MAX_LEN) {
      return NextResponse.json(
        { error: `Post must be 1 to ${MAX_LEN} characters.` },
        { status: 400 }
      );
    }

    const verdict = moderateCommunityPost(body);
    if (verdict.action === "reject") {
      return NextResponse.json(
        { error: verdict.message || blockedLanguageMessage(), warning: true },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("community_posts")
      .insert({
        author_id: user.id,
        author_email: user.email,
        body,
        status: "published",
        hold_reason: null,
      })
      .select("id,status")
      .single();

    if (error) {
      console.warn("[community] insert", error.message);
      if (isBlockedLanguageError(error)) {
        return NextResponse.json(
          { error: blockedLanguageMessage(), warning: true },
          { status: 400 }
        );
      }
      return NextResponse.json(
        {
          error: isSetupGap(error)
            ? "Discussions are setting up. Try again soon."
            : "Could not save the post. Check that your account is approved, then try again.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      id: data?.id,
      status: "published",
      message: "Posted.",
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not post." },
      { status: 500 }
    );
  }
}
