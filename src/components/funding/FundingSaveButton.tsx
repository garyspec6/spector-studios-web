"use client";

import Link from "next/link";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { canAccess } from "@/lib/membership-plans";
import UpgradePrompt from "@/components/membership/UpgradePrompt";

export default function FundingSaveButton({
  saved,
  busy,
  onToggle,
  compact = false,
  hideIfGated = false,
}: {
  saved: boolean;
  busy: boolean;
  onToggle: () => void;
  compact?: boolean;
  hideIfGated?: boolean;
}) {
  const { user, loading, isAdmin, membershipTier } = useAuth();
  const canSave = canAccess("save_funding", membershipTier, isAdmin);

  if (loading) return null;

  if (!user) {
    if (hideIfGated) return null;
    return (
      <p className="text-sm text-slate-600">
        <Link href="/login?next=/funding" className="text-gold-800 font-semibold hover:underline">
          Log in
        </Link>{" "}
        with Creator Membership to save listings and see deadline countdowns.
      </p>
    );
  }

  if (!canSave) {
    if (hideIfGated) return null;
    return <UpgradePrompt feature="save_funding" compact={compact} />;
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={busy}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-800 hover:text-gold-900 disabled:opacity-60"
    >
      {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
      {saved ? "Saved" : "Save"}
    </button>
  );
}
