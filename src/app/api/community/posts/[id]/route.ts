import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSetupGap } from "@/lib/supabase/missing";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) {
    return NextResponse.json({ success: false, error: "Post not found" }, { status: 400 });
  }

  try {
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

    let { data, error } = await supabase.rpc("delete_community_post", { p_id: id });
    if (error && isSetupGap(error) && me?.is_admin) {
      const fallback = await supabase.rpc("admin_delete_community_post", { p_id: id });
      data = fallback.data;
      error = fallback.error;
    }
    if (error) {
      console.warn("[community] delete", error.message);
      return NextResponse.json(
        {
          success: false,
          error: isSetupGap(error)
            ? me?.is_admin
              ? "Run docs/community-posts-author-delete-setup.sql (setup order step 35) in the SQL Editor, then try again."
              : "Could not delete this post. Please try again shortly."
            : "Could not delete this post.",
        },
        { status: 400 }
      );
    }
    const result = data as { success?: boolean; error?: string } | null;
    if (!result?.success) {
      return NextResponse.json(
        { success: false, error: result?.error || "Could not delete that post." },
        { status: 400 }
      );
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, error: "Could not delete that post." }, { status: 500 });
  }
}
