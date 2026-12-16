import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { isSetupGap } from "@/lib/supabase/missing";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) {
    return NextResponse.json({ success: false, error: "Member not found" }, { status: 400 });
  }

  try {
    const json = (await request.json()) as { is_donor?: unknown; is_partner?: unknown };
    const isDonor = typeof json.is_donor === "boolean" ? json.is_donor : null;
    const isPartner = typeof json.is_partner === "boolean" ? json.is_partner : null;
    if (isDonor === null && isPartner === null) {
      return NextResponse.json(
        { success: false, error: "Choose Donor or Partner to update." },
        { status: 400 }
      );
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

    const { data, error } = await supabase.rpc("admin_set_member_identity", {
      p_profile_id: id,
      p_is_donor: isDonor,
      p_is_partner: isPartner,
    });
    if (!error) {
      const result = data as {
        success?: boolean;
        error?: string;
        is_donor?: boolean;
        is_partner?: boolean;
      } | null;
      if (!result?.success) {
        return NextResponse.json(
          { success: false, error: result?.error || "Could not update that listing." },
          { status: 400 }
        );
      }
      return NextResponse.json(result);
    }
    if (!isSetupGap(error)) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    const service = createServiceClient();
    if (!service) {
      return NextResponse.json(
        {
          success: false,
          error: "Run docs/signup-codes-setup.sql (setup order step 24) in the SQL Editor, then try again.",
        },
        { status: 400 }
      );
    }

    const patch: { is_donor?: boolean; is_partner?: boolean; updated_at: string } = {
      updated_at: new Date().toISOString(),
    };
    if (isDonor !== null) patch.is_donor = isDonor;
    if (isPartner !== null) patch.is_partner = isPartner;
    const updated = await service
      .from("profiles")
      .update(patch)
      .eq("id", id)
      .select("is_donor, is_partner")
      .maybeSingle();
    if (updated.error || !updated.data) {
      return NextResponse.json(
        { success: false, error: "Could not update that listing." },
        { status: 400 }
      );
    }
    return NextResponse.json({
      success: true,
      is_donor: !!updated.data.is_donor,
      is_partner: !!updated.data.is_partner,
    });
  } catch {
    return NextResponse.json({ success: false, error: "Could not update that listing." }, { status: 500 });
  }
}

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
