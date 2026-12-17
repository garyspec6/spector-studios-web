"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Camera } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { canAccess } from "@/lib/membership-plans";
import UpgradePrompt from "@/components/membership/UpgradePrompt";
import { isSetupGap } from "@/lib/supabase/missing";
import {
  blockedLanguageMessage,
  isBlockedLanguageError,
  isModerationWarningText,
  publicTextAllowed,
  rejectIfBlocked,
} from "@/lib/moderation";
import ModerationWarning from "@/components/community/ModerationWarning";
import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_WAIVER_TEXT,
  equipmentPhotoUrl,
  type MemberEquipmentListing,
} from "@/lib/equipment-listings";

const ACCEPT = ".jpg,.jpeg,.png,.webp";
const MAX_BYTES = 5 * 1024 * 1024;

export default function MemberEquipment() {
  const { user, loading, isAdmin, membershipTier } = useAuth();
  const canPost = canAccess("post_equipment", membershipTier, isAdmin);
  const [setupRequired, setSetupRequired] = useState(false);
  const [publicListings, setPublicListings] = useState<MemberEquipmentListing[]>([]);
  const [mine, setMine] = useState<MemberEquipmentListing[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(EQUIPMENT_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [dailyPrice, setDailyPrice] = useState("");
  const [city, setCity] = useState("");
  const [contactMethod, setContactMethod] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [waiverName, setWaiverName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function load(userId?: string) {
    const supabase = createClient();
    const publicRes = await supabase
      .from("member_equipment_listings")
      .select("id, profile_id, title, category, description, daily_price, city, contact_method, photo_path, status, created_at")
      .eq("status", "approved")
      .order("created_at", { ascending: false });
    if (publicRes.error) {
      if (isSetupGap(publicRes.error)) {
        setSetupRequired(true);
        return;
      }
      setError(publicRes.error.message);
      return;
    }
    setSetupRequired(false);
    setPublicListings(
      ((publicRes.data || []) as MemberEquipmentListing[]).filter((row) =>
        publicTextAllowed(row.title, row.description, row.city, row.contact_method)
      )
    );

    if (userId) {
      const mineRes = await supabase
        .from("member_equipment_listings")
        .select("id, profile_id, title, category, description, daily_price, city, contact_method, photo_path, status, created_at")
        .eq("profile_id", userId)
        .order("created_at", { ascending: false });
      if (!mineRes.error) setMine((mineRes.data || []) as MemberEquipmentListing[]);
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
    if (!accepted) {
      setError("Read and tick the waiver before you submit.");
      return;
    }
    if (waiverName.trim().length < 2) {
      setError("Type your full name as a signature.");
      return;
    }
    const price = parseFloat(dailyPrice);
    if (!Number.isFinite(price) || price < 0) {
      setError("Enter a daily price of zero or more.");
      return;
    }
    if (file && file.size > MAX_BYTES) {
      setError("Photos must be 5 MB or smaller.");
      return;
    }
    const blocked = rejectIfBlocked(title, description, city, contactMethod, waiverName);
    if (blocked) {
      setError(blocked);
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      let photoPath: string | null = null;
      if (file) {
        const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
        if (!["jpg", "jpeg", "png", "webp"].includes(ext)) {
          throw new Error("Upload a JPG, PNG, or WebP photo.");
        }
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage.from("equipment-photos").upload(path, file, {
          contentType: file.type || undefined,
          upsert: false,
        });
        if (uploadError) {
          if (isSetupGap(uploadError) || /bucket|not found/i.test(uploadError.message)) {
            throw new Error("Member equipment listings are setting up. Run equipment-rentals-setup.sql in the Supabase SQL Editor, then refresh.");
          }
          throw new Error(uploadError.message);
        }
        photoPath = path;
      }

      const { data, error: rpcError } = await supabase.rpc("submit_member_equipment", {
        p_title: title.trim(),
        p_category: category,
        p_description: description.trim(),
        p_daily_price: price,
        p_city: city.trim(),
        p_contact_method: contactMethod.trim(),
        p_photo_path: photoPath,
        p_waiver_name: waiverName.trim(),
        p_accepted: true,
      });
      if (rpcError) {
        if (isBlockedLanguageError(rpcError)) throw new Error(blockedLanguageMessage());
        if (isSetupGap(rpcError)) {
          throw new Error("Member equipment listings are setting up. Run equipment-rentals-setup.sql in the Supabase SQL Editor, then refresh.");
        }
        throw rpcError;
      }
      const result = data as { success?: boolean; error?: string };
      if (!result?.success) throw new Error(result?.error || "Could not save this listing.");

      setTitle("");
      setDescription("");
      setDailyPrice("");
      setCity("");
      setContactMethod("");
      setFile(null);
      setAccepted(false);
      setWaiverName("");
      setMessage("Listing submitted. It stays hidden until an admin approves it.");
      await load(user.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not save this listing.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="surface-card p-6 sm:p-8 mb-10" aria-labelledby="member-equipment-heading">
      <div className="flex items-start gap-3 mb-4">
        <Camera className="w-6 h-6 text-gold-600 shrink-0 mt-0.5" aria-hidden />
        <div>
          <h2 id="member-equipment-heading" className="text-xl sm:text-2xl font-semibold text-cloud-dusk">
            Member equipment for rent
          </h2>
          <p className="text-slate-600 text-sm mt-1 max-w-3xl">
            Crew can list gear they own. Listings go live only after an admin reviews them. Spector
            Studios does not take a cut and is not a party to the rental.
          </p>
        </div>
      </div>

      {setupRequired ? (
        <p className="text-slate-600 text-sm">
          Setting up. Run equipment-rentals-setup.sql in the Supabase SQL Editor, then refresh.
        </p>
      ) : (
        <>
          {publicListings.length === 0 ? (
            <p className="text-slate-500 text-sm mb-6">No member gear is listed yet.</p>
          ) : (
            <ul className="grid sm:grid-cols-2 gap-4 mb-8">
              {publicListings.map((item) => (
                <li key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
                  {item.photo_path && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={equipmentPhotoUrl(item.photo_path) || ""}
                      alt=""
                      className="w-full h-40 object-cover rounded-lg mb-3"
                    />
                  )}
                  <p className="font-semibold text-cloud-dusk">{item.title}</p>
                  <p className="text-sm text-slate-600">
                    {item.category} · {item.city} · CAD {Number(item.daily_price).toFixed(2)} per day
                  </p>
                  <p className="text-sm text-slate-600 mt-2">{item.description}</p>
                  <p className="text-xs text-slate-500 mt-2">Contact: {item.contact_method}</p>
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
              to list equipment you own.
            </p>
          ) : !canPost ? (
            <UpgradePrompt feature="post_equipment" compact />
          ) : (
            <>
              {mine.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-slate-800 mb-2">Your listings</h3>
                  <ul className="space-y-2 text-sm">
                    {mine.map((item) => (
                      <li
                        key={item.id}
                        className="flex justify-between gap-3 border-b border-slate-100 pb-2 last:border-0"
                      >
                        <span className="text-slate-800">{item.title}</span>
                        <span className="text-gold-800 shrink-0 capitalize">{item.status}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <h3 className="font-semibold text-slate-800">List your equipment</h3>
                </div>
                <div>
                  <label htmlFor="eqTitle" className="block text-sm font-medium text-slate-700 mb-1">
                    Title
                  </label>
                  <input
                    id="eqTitle"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                    placeholder="e.g. Sony FX3 body"
                  />
                </div>
                <div>
                  <label htmlFor="eqCat" className="block text-sm font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    id="eqCat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-gold-500"
                  >
                    {EQUIPMENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="eqDesc" className="block text-sm font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    id="eqDesc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    rows={3}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                  />
                </div>
                <div>
                  <label htmlFor="eqPrice" className="block text-sm font-medium text-slate-700 mb-1">
                    Daily price (CAD)
                  </label>
                  <input
                    id="eqPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={dailyPrice}
                    onChange={(e) => setDailyPrice(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                  />
                </div>
                <div>
                  <label htmlFor="eqCity" className="block text-sm font-medium text-slate-700 mb-1">
                    City
                  </label>
                  <input
                    id="eqCity"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="eqContact" className="block text-sm font-medium text-slate-700 mb-1">
                    Contact method
                  </label>
                  <input
                    id="eqContact"
                    value={contactMethod}
                    onChange={(e) => setContactMethod(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                    placeholder="Email or phone for renters"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="eqPhoto" className="block text-sm font-medium text-slate-700 mb-1">
                    Photo (optional)
                  </label>
                  <input
                    id="eqPhoto"
                    type="file"
                    accept={ACCEPT}
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gold-50 file:text-gold-700"
                  />
                </div>
                <div className="sm:col-span-2 rounded-xl border border-gold-200 bg-gold-50/60 p-4">
                  <p className="text-sm font-semibold text-cloud-dusk mb-2">Liability waiver</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{EQUIPMENT_WAIVER_TEXT}</p>
                  <label className="mt-3 flex items-start gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={accepted}
                      onChange={(e) => setAccepted(e.target.checked)}
                      className="mt-1 border-slate-300 text-gold-600 focus:ring-gold-500"
                    />
                    I have read this waiver and I agree.
                  </label>
                  <label htmlFor="eqSign" className="block text-sm font-medium text-slate-700 mt-3 mb-1">
                    Type your full name as a signature
                  </label>
                  <input
                    id="eqSign"
                    value={waiverName}
                    onChange={(e) => setWaiverName(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-gold-500"
                  />
                </div>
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
            </>
          )}
        </>
      )}
    </section>
  );
}
