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
    if (!me?.is_admin) {
      return NextResponse.json({ success: false, error: "Admin only" }, { status: 403 });
    }

    const { data, error } = await supabase.rpc("admin_delete_community_post", { p_id: id });
    if (error) {
      console.warn("[community] delete", error.message);
      return NextResponse.json(
        {
          success: false,
          error: isSetupGap(error)
            ? "Run docs/community-posts-admin-delete-setup.sql (setup order step 26) in the SQL Editor, then try again."
            : "Could not delete that post.",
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
