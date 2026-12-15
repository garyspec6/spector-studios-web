import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) {
    return NextResponse.json({ success: false, error: "Member not found" }, { status: 400 });
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ success: false, error: "Not signed in" }, { status: 401 });
    }

    const { data, error } = await supabase.rpc("admin_delete_member", { p_profile_id: id });
    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: "Run member-moderation-setup.sql in the Supabase SQL Editor, then try again.",
        },
        { status: 400 }
      );
    }
    const result = data as { success?: boolean; error?: string } | null;
    if (!result?.success) {
      return NextResponse.json(
        { success: false, error: result?.error || "Could not delete that member." },
        { status: 400 }
      );
    }

    const service = createServiceClient();
    if (service) {
      const deleted = await service.auth.admin.deleteUser(id);
      if (deleted.error) {
        return NextResponse.json({
          success: true,
          authDeleted: false,
          error: "Profile removed. The login record could not be deleted automatically.",
        });
      }
    }

    return NextResponse.json({ success: true, authDeleted: Boolean(service) });
  } catch {
    return NextResponse.json({ success: false, error: "Could not delete that member." }, { status: 500 });
  }
}
