"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Profile, MemberRole } from "@/types/database";
import { MEMBER_ROLE_OPTIONS, formatRoleLabel } from "@/lib/member-roles";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import WorkshopBadges from "@/components/WorkshopBadges";
import { uniqueWorkshopNames } from "@/lib/workshop-attendance";
import { isSetupGap } from "@/lib/supabase/missing";

type RoleFilter = "all" | MemberRole;

export default function DirectoryPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [workshopsByProfile, setWorkshopsByProfile] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setError(
        "Supabase not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (or connect the Supabase Vercel integration / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)."
      );
      setLoading(false);
      return;
    }
    const supabase = createClient();
    supabase
      .from("profiles")
      .select("*")
      .eq("is_approved", true)
      .order("points", { ascending: false })
      .then(async ({ data, error: err }) => {
        if (err) setError(err.message);
        else setProfiles((data || []) as Profile[]);
        const { data: att, error: attErr } = await supabase
          .from("workshop_attendance")
          .select("profile_id, workshop_name")
          .eq("status", "approved");
        if (!attErr && att) {
          const grouped: Record<string, { workshop_name: string }[]> = {};
          for (const row of att as { profile_id: string; workshop_name: string }[]) {
            (grouped[row.profile_id] ||= []).push(row);
          }
          const mapped: Record<string, string[]> = {};
          for (const [id, rows] of Object.entries(grouped)) {
            mapped[id] = uniqueWorkshopNames(rows);
          }
          setWorkshopsByProfile(mapped);
        } else if (attErr && !isSetupGap(attErr)) {
          console.warn("[directory] workshop attendance", attErr.message);
        }
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    if (roleFilter === "all") return profiles;
    return profiles.filter((p) => p.role === roleFilter);
  }, [profiles, roleFilter]);

  const tabButton = (id: RoleFilter, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => setRoleFilter(id)}
      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
        roleFilter === id
          ? "bg-gold-500 text-white shadow-sm"
          : "bg-white border border-slate-200 text-slate-600 hover:border-gold-300"
      }`}
    >
      {label}
    </button>
  );

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">Member Directory</h1>
        <p className="text-slate-600 mb-4">Searchable crew directory, sorted by points. Filter by the same roles used at sign-up.</p>

        <div className="flex flex-wrap gap-2 mb-8 items-center">
          {tabButton("all", "All")}
          {MEMBER_ROLE_OPTIONS.map((r) => tabButton(r.value, r.label))}
        </div>

        {error && (
          <div className="rounded-lg border border-gold-200 bg-gold-50 p-4 text-gold-800">
            <p className="font-medium">Setup required</p>
            <p className="text-sm mt-1">{error}</p>
            <p className="text-sm mt-2">
              Run <code className="bg-gold-100 px-1 rounded">supabase/schema.sql</code> and{" "}
              <code className="bg-gold-100 px-1 rounded">supabase/profile-fields-migration.sql</code>{" "}
              if you need new roles (writer, HMU) and profile fields.
            </p>
          </div>
        )}

        {loading && !error && <p className="text-slate-500">Loading directory...</p>}

        {!loading && !error && filtered.length === 0 && (
          <p className="text-slate-600">
            {profiles.length === 0
              ? "No approved members yet. Complete training and get approved to appear here."
              : `No approved members in “${roleFilter === "all" ? "All" : formatRoleLabel(roleFilter)}” yet.`}
          </p>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="text-lg font-semibold text-slate-800">{p.full_name || "Unnamed"}</div>
                <p className="text-slate-600 text-sm">{formatRoleLabel(p.role)}</p>
                <WorkshopBadges names={workshopsByProfile[p.id] || []} />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {p.is_partner && (
                    <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      Partner
                    </span>
                  )}
                  {p.is_donor && (
                    <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-gold-50 text-gold-800 border border-gold-200/80">
                      Donor
                    </span>
                  )}
                </div>
                <p className="text-gold-600 font-medium mt-2">{p.points} pts</p>
                <p className="text-slate-500 text-sm mt-1">{p.total_verified_hours}h verified</p>
                {p.location && (
                  <p className="text-slate-500 text-sm mt-1">{p.location}</p>
                )}
                {p.bio && <p className="text-slate-600 text-sm mt-2 line-clamp-2">{p.bio}</p>}
                {p.demo_reel_url && (
                  <a
                    href={p.demo_reel_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gold-600 hover:text-gold-700 text-sm mt-2 inline-block"
                  >
                    View demo reel →
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
