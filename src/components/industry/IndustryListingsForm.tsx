"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { isSetupGap } from "@/lib/supabase/missing";
import {
  blockedLanguageMessage,
  isBlockedLanguageError,
  isModerationWarningText,
  publicTextAllowed,
  rejectIfBlocked,
} from "@/lib/moderation";
import ModerationWarning from "@/components/community/ModerationWarning";
import { canAccess } from "@/lib/membership-plans";
import UpgradePrompt from "@/components/membership/UpgradePrompt";
import type { IndustryListing, IndustryListingKind } from "@/lib/industry-listings";

export default function IndustryListingsForm() {
  const { user, loading, isAdmin, membershipTier } = useAuth();
  const [setupRequired, setSetupRequired] = useState(false);
  const [approved, setApproved] = useState<IndustryListing[]>([]);
  const [mine, setMine] = useState<IndustryListing[]>([]);
  const [kind, setKind] = useState<IndustryListingKind>("vendor");
  const [name, setName] = useState("");
  const [detail, setDetail] = useState("");
  const [city, setCity] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [isHiring, setIsHiring] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const canPost = canAccess("post_vendor_listings", membershipTier, isAdmin);

  async function load(userId?: string) {
    const supabase = createClient();
    const publicRes = await supabase
      .from("member_vendor_listings")
      .select(
        "id, profile_id, kind, name, detail, city, website_url, contact_email, contact_phone, is_hiring, status, created_at"
      )
      .eq("status", "approved")
      .order("created_at", { ascending: false });
    if (publicRes.error) {
      if (isSetupGap(publicRes.error)) {
        setSetupRequired(true);
        return;
      }
      return;
    }
    setSetupRequired(false);
    setApproved(
      ((publicRes.data || []) as IndustryListing[]).filter((row) =>
        publicTextAllowed(row.name, row.detail, row.city)
      )
    );
    if (userId) {
      const mineRes = await supabase
        .from("member_vendor_listings")
        .select(
          "id, profile_id, kind, name, detail, city, website_url, contact_email, contact_phone, is_hiring, status, created_at"
        )
        .eq("profile_id", userId)
        .order("created_at", { ascending: false });
      if (!mineRes.error) setMine((mineRes.data || []) as IndustryListing[]);
    } else {
      setMine([]);
    }
  }

  useEffect(() => {
    void load(user?.id);
  }, [user?.id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setMessage(null);
    const blocked = rejectIfBlocked(name, detail, city);
    if (blocked) {
      setError(blocked);
      return;
    }
    setSubmitting(true);
    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("submit_member_vendor_listing", {
        p_kind: kind,
        p_name: name.trim(),
        p_detail: detail.trim() || null,
        p_city: city.trim() || null,
        p_website_url: websiteUrl.trim() || null,
        p_contact_email: contactEmail.trim() || null,
        p_contact_phone: contactPhone.trim() || null,
        p_is_hiring: kind === "company" ? isHiring : false,
      });
      if (rpcError) {
        if (isBlockedLanguageError(rpcError)) throw new Error(blockedLanguageMessage());
        if (isSetupGap(rpcError)) {
          throw new Error(
            "Vendor listings are setting up. Run tier-access-setup.sql in the Supabase SQL Editor, then refresh."
          );
        }
        throw rpcError;
      }
      const result = data as { success?: boolean; error?: string };
      if (!result?.success) throw new Error(result?.error || "Could not save this listing.");
      setName("");
      setDetail("");
      setCity("");
      setWebsiteUrl("");
      setContactEmail("");
      setContactPhone("");
      setIsHiring(false);
      setMessage("Listing submitted. It stays hidden until an admin approves it.");
      await load(user.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not save this listing.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="surface-card p-6 sm:p-8 mb-10" aria-labelledby="industry-listings-heading">
      <div className="flex items-start gap-3 mb-4">
        <Building2 className="w-6 h-6 text-gold-600 shrink-0 mt-0.5" aria-hidden />
        <div>
          <h2 id="industry-listings-heading" className="text-xl sm:text-2xl font-semibold text-cloud-dusk">
            Vendor and company listings
          </h2>
          <p className="text-slate-600 text-sm mt-1 max-w-3xl">
            Industry / Company members can submit a vendor or featured company listing. An admin
            reviews it before it appears here.
          </p>
        </div>
      </div>

      {setupRequired ? (
        <p className="text-slate-600 text-sm">
          Setting up. Run tier-access-setup.sql in the Supabase SQL Editor, then refresh.
        </p>
      ) : (
        <>
          {approved.length > 0 && (
            <ul className="grid sm:grid-cols-2 gap-4 mb-8">
              {approved.map((item) => (
                <li key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-xs uppercase tracking-wide text-gold-800">
                    {item.kind === "company" ? "Featured Company" : "Vendor"}
                  </p>
                  <p className="font-semibold text-cloud-dusk mt-1">{item.name}</p>
                  {item.detail && <p className="text-sm text-slate-600 mt-1">{item.detail}</p>}
                  {item.city && <p className="text-sm text-slate-500">{item.city}</p>}
                  {item.is_hiring && (
                    <span className="inline-block mt-2 rounded-full bg-gold-100 text-gold-800 text-xs px-2 py-0.5">
                      Hiring
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}

          {loading ? (
            <p className="text-slate-500 text-sm">Loading...</p>
          ) : !user ? (
            <p className="text-slate-600 text-sm">
              <Link href="/login?next=/equipment-vendors" className="text-gold-800 font-semibold hover:underline">
                Log in
              </Link>{" "}
              with Industry / Company to submit a listing.
            </p>
          ) : !canPost ? (
            <UpgradePrompt feature="post_vendor_listings" compact />
          ) : (
            <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="indKind" className="block text-sm font-medium text-slate-700 mb-1">
                  Listing type
                </label>
                <select
                  id="indKind"
                  value={kind}
                  onChange={(e) => setKind(e.target.value as IndustryListingKind)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-gold-500"
                >
                  <option value="vendor">Equipment vendor</option>
                  <option value="company">Featured Company</option>
                </select>
              </div>
              <div>
                <label htmlFor="indName" className="block text-sm font-medium text-slate-700 mb-1">
                  Name
                </label>
                <input
                  id="indName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="indDetail" className="block text-sm font-medium text-slate-700 mb-1">
                  {kind === "company" ? "Focus area" : "Service type"}
                </label>
                <input
                  id="indDetail"
                  value={detail}
                  onChange={(e) => setDetail(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                />
              </div>
              <div>
                <label htmlFor="indCity" className="block text-sm font-medium text-slate-700 mb-1">
                  City
                </label>
                <input
                  id="indCity"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                />
              </div>
              <div>
                <label htmlFor="indWeb" className="block text-sm font-medium text-slate-700 mb-1">
                  Website
                </label>
                <input
                  id="indWeb"
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                  placeholder="https://"
                />
              </div>
              <div>
                <label htmlFor="indEmail" className="block text-sm font-medium text-slate-700 mb-1">
                  Email
                </label>
                <input
                  id="indEmail"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                />
              </div>
              <div>
                <label htmlFor="indPhone" className="block text-sm font-medium text-slate-700 mb-1">
                  Phone
                </label>
                <input
                  id="indPhone"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                />
              </div>
              {kind === "company" && (
                <label className="sm:col-span-2 flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isHiring}
                    onChange={(e) => setIsHiring(e.target.checked)}
                    className="border-slate-300 text-gold-600 focus:ring-gold-500"
                  />
                  We are hiring
                </label>
              )}
              {error && (
                <div className="sm:col-span-2">
                  {isModerationWarningText(error) ? (
                    <ModerationWarning message={error} />
                  ) : (
                    <p className="text-red-600 text-sm">{error}</p>
                  )}
                </div>
              )}
              {message && <p className="sm:col-span-2 text-gold-800 text-sm">{message}</p>}
              {mine.length > 0 && (
                <ul className="sm:col-span-2 text-sm text-slate-600 space-y-1">
                  {mine.map((item) => (
                    <li key={item.id}>
                      {item.name} · {item.status}
                    </li>
                  ))}
                </ul>
              )}
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 rounded-lg bg-gold-500 text-white font-medium hover:bg-gold-600 disabled:opacity-60"
                >
                  {submitting ? "Submitting..." : "Submit listing"}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  );
}
