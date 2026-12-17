"use client";

import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import {
  Shield,
  Clock,
  FileUp,
  Users,
  GraduationCap,
  UserCircle,
  FileSignature,
  CreditCard,
  Calendar,
  Mail,
  MessageCircle,
  Banknote,
} from "lucide-react";
import Link from "next/link";
import AdminPlatformSettings from "@/components/admin/AdminPlatformSettings";
import AdminMembershipTiers from "@/components/admin/AdminMembershipTiers";
import AdminWorkshopAttendance from "@/components/admin/AdminWorkshopAttendance";
import AdminEquipmentListings from "@/components/admin/AdminEquipmentListings";
import AdminIndustryListings from "@/components/admin/AdminIndustryListings";
import AdminImpactMetrics from "@/components/admin/AdminImpactMetrics";
import AdminPendingProfiles from "@/components/admin/AdminPendingProfiles";
import AdminProfilePhotos from "@/components/admin/AdminProfilePhotos";
import AdminFunding from "@/components/admin/AdminFunding";
import { formatRoleLabel } from "@/lib/member-roles";
import { isSetupGap } from "@/lib/supabase/missing";
import type { AdminMemberRecord } from "@/lib/admin-members";
import { parseAccountStatus } from "@/lib/account-status";
import AdminDeletePostButton from "@/components/community/AdminDeletePostButton";

interface PendingHour {
  id: string;
  profile_id: string;
  production_name: string | null;
  department: string | null;
  role: string | null;
  hours_worked: number;
  document_url: string | null;
  document_path: string | null;
  worked_on: string | null;
  created_at: string;
  full_name: string | null;
}

interface ContactRow {
  id: string;
  email: string;
  message: string;
  created_at: string;
}

interface HeldPost {
  id: string;
  author_email: string | null;
  body: string;
  hold_reason: string | null;
  created_at: string;
}

export default function AdminPage() {
  const { user, loading, isAdmin } = useAuth();
  const [profiles, setProfiles] = useState<AdminMemberRecord[]>([]);
  const [hours, setHours] = useState<PendingHour[]>([]);
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [contactsSetup, setContactsSetup] = useState(false);
  const [heldPosts, setHeldPosts] = useState<HeldPost[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [approving, setApproving] = useState<string | null>(null);
  const [hoursNotice, setHoursNotice] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (!loading && user && !isAdmin) {
      router.push("/");
      return;
    }
  }, [user, loading, isAdmin, router]);

  useEffect(() => {
    if (!user || !isAdmin) return;
    async function load() {
      const supabase = createClient();
      const [membersRes, hoursRes, contRes, heldRes] = await Promise.all([
        supabase.rpc("get_admin_members", { p_search: null }),
        supabase.rpc("get_pending_verified_hours"),
        supabase.from("contact_messages").select("id,email,message,created_at").order("created_at", { ascending: false }).limit(50),
        supabase
          .from("community_posts")
          .select("id,author_email,body,hold_reason,created_at")
          .eq("status", "held")
          .order("created_at", { ascending: false })
          .limit(50),
      ]);
      if (!membersRes.error) {
        setProfiles(
          ((membersRes.data || []) as AdminMemberRecord[]).filter(
            (row) => parseAccountStatus(row.account_status, row.is_approved) === "pending"
          )
        );
      } else if (isSetupGap(membersRes.error)) {
        const pending = await supabase.rpc("get_pending_profiles");
        setProfiles((pending.data || []) as AdminMemberRecord[]);
      }
      setHours(hoursRes.data || []);
      if (!contRes.error) {
        setContactsSetup(false);
        setContacts((contRes.data as ContactRow[]) || []);
      } else if (isSetupGap(contRes.error)) {
        setContactsSetup(true);
      }
      if (!heldRes.error) setHeldPosts((heldRes.data as HeldPost[]) || []);
      setLoadingData(false);
    }
    load();
  }, [user?.id, isAdmin]);

  async function approveProfile(id: string) {
    setApproving(`profile-${id}`);
    const supabase = createClient();
    const { data } = await supabase.rpc("admin_approve_profile", { p_profile_id: id });
    const result = data as { success: boolean };
    if (result?.success) setProfiles((p) => p.filter((x) => x.id !== id));
    setApproving(null);
  }

  async function rejectProfile(id: string, reason: string) {
    setApproving(`reject-${id}`);
    const supabase = createClient();
    const { data, error } = await supabase.rpc("admin_reject_profile", {
      p_profile_id: id,
      p_reason: reason || null,
    });
    const result = data as { success?: boolean };
    if (!error && result?.success) setProfiles((p) => p.filter((x) => x.id !== id));
    setApproving(null);
  }

  async function approveHours(id: string) {
    setApproving(`hours-${id}`);
    setHoursNotice(null);
    const supabase = createClient();
    const { data } = await supabase.rpc("admin_approve_verified_hours", { p_id: id });
    const result = data as { success?: boolean; points_added?: number };
    if (result?.success) {
      setHours((h) => h.filter((x) => x.id !== id));
      const pts = Number(result.points_added);
      setHoursNotice(
        Number.isFinite(pts)
          ? `Approved. ${pts} point${pts === 1 ? "" : "s"} added.`
          : "Approved. Hours added to the member profile."
      );
    }
    setApproving(null);
  }

  async function openHourDocument(row: PendingHour) {
    const supabase = createClient();
    if (row.document_path) {
      const { data } = await supabase.storage.from("call-sheets").createSignedUrl(row.document_path, 120);
      if (data?.signedUrl) {
        window.open(data.signedUrl, "_blank", "noopener,noreferrer");
        return;
      }
    }
    if (row.document_url) {
      window.open(row.document_url, "_blank", "noopener,noreferrer");
    }
  }

  if (loading || !user) return null;
  if (!isAdmin) return null;

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2 flex items-center gap-2">
          <Shield className="w-8 h-8" />
          Admin Dashboard
        </h1>
        <p className="text-slate-600 mb-6">
          Review queues, platform settings, and roadmap tools for running the member lifecycle end to
          end.{" "}
          <Link href="/admin/members" className="text-gold-700 font-medium hover:underline">
            Search all members
          </Link>
        </p>

        {loadingData ? (
          <p className="text-slate-600 mb-8">Loading review queues...</p>
        ) : (
          <div className="space-y-8 mb-8">
            <AdminPendingProfiles
              profiles={profiles}
              approving={approving}
              onApprove={approveProfile}
              onReject={rejectProfile}
            />

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Pending verified hours
              </h2>
              <p className="text-sm text-slate-600 mb-4">
                Approving adds the hours to the member profile and 1 point per hour. Upload does not
                add points.
              </p>
              {hoursNotice ? <p className="text-sm text-gold-800 mb-3">{hoursNotice}</p> : null}
              {hours.length === 0 ? (
                <p className="text-slate-500">No pending verifications.</p>
              ) : (
                <ul className="space-y-3">
                  {hours.map((h) => (
                    <li
                      key={h.id}
                      className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0"
                    >
                      <div>
                        <p className="font-medium">{h.full_name || "No name"}</p>
                        <p className="text-sm text-slate-600">
                          {h.worked_on ? `${h.worked_on} · ` : ""}
                          {h.production_name || "Untitled"} ·{" "}
                          {h.role ? formatRoleLabel(h.role) : h.department || "Not listed"} · {h.hours_worked}h
                        </p>
                        {(h.document_path || h.document_url) && (
                          <button
                            type="button"
                            onClick={() => void openHourDocument(h)}
                            className="text-xs text-gold-600 hover:text-gold-700 flex items-center gap-1 mt-1"
                          >
                            <FileUp className="w-3 h-3" />
                            View call sheet
                          </button>
                        )}
                      </div>
                      <button
                        onClick={() => approveHours(h.id)}
                        disabled={!!approving}
                        className="px-4 py-2 rounded-lg bg-gold-600 text-white font-medium hover:bg-gold-700 disabled:opacity-60"
                      >
                        {approving === `hours-${h.id}` ? "..." : "Approve"}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <AdminProfilePhotos />
          </div>
        )}

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Administrator capabilities</h2>
          <p className="text-sm text-slate-600 mb-5 max-w-3xl">
            These are the controls we are building toward. Items marked{" "}
            <span className="font-medium text-gold-800">Live</span> are available in this dashboard
            today; <span className="font-medium text-gold-800">Roadmap</span> items will appear here
            as we wire contracts, payments, workshop management, and training sign-off.
          </p>
          <ul className="grid sm:grid-cols-2 gap-4">
            <CapabilityCard
              icon={Users}
              title="Approve or decline new members"
              desc="Review signups. Approve them into the directory, or decline with an optional reason."
              status="live"
              statusNote="Pending queue at the top of this page. Remove or reinstate existing members on /admin/members."
            />
            <CapabilityCard
              icon={GraduationCap}
              title="Approve completed training"
              desc="Optional admin sign-off on module completions (stacked with points and certs)."
              status="roadmap"
              statusNote="Members complete modules today; approval queue comes next."
            />
            <CapabilityCard
              icon={UserCircle}
              title="Approve profiles before publishing"
              desc="Directory and public-facing bios only go live after your OK."
              status="live"
              statusNote="Pending signups, headshots, and company logos are in the queues at the top of this page."
            />
            <CapabilityCard
              icon={FileSignature}
              title="Send contracts automatically"
              desc="Trigger agreement emails or e-sign flows when a member is approved."
              status="roadmap"
              statusNote={
                <>
                  Admin workspace:{" "}
                  <Link href="/contracts" className="text-gold-700 hover:underline font-medium">
                    /contracts
                  </Link>
                </>
              }
            />
            <CapabilityCard
              icon={CreditCard}
              title="Track payments"
              desc="Membership, workshops, and certification fees in one ledger."
              status="live"
              statusNote="Public payment plans are paused. You can still set a stored plan by email below."
            />
            <CapabilityCard
              icon={Calendar}
              title="Manage workshops"
              desc="Confirm attendance and award 20 points per in-person workshop day."
              status="live"
              statusNote="Pending claims and check-in are below."
            />
            <CapabilityCard
              icon={Banknote}
              title="Funding Finder listings"
              desc="Add, edit, archive, or CSV-import Canadian funding opportunities."
              status="live"
              statusNote={
                <>
                  Editor below, plus{" "}
                  <Link href="/admin/funding" className="text-gold-700 hover:underline font-medium">
                    /admin/funding
                  </Link>
                </>
              }
            />
          </ul>
        </section>

        <div className="space-y-8">
          <AdminMembershipTiers />
          <AdminImpactMetrics />
          <AdminWorkshopAttendance />
          <AdminEquipmentListings />
          <AdminIndustryListings />
          <AdminFunding />
          <AdminPlatformSettings />

          {!loadingData && (
            <>
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Mail className="w-5 h-5 text-gold-600" />
                Contact us (submissions)
              </h2>
              <p className="text-sm text-slate-600 mb-4">
                Messages from the public <Link href="/contact" className="text-gold-700 font-medium hover:underline">Contact</Link>{" "}
                page: email and note (max 150 characters each submission).
              </p>
              {contactsSetup ? (
                <p className="text-slate-500">
                  Could not load messages. Run{" "}
                  <code className="text-xs bg-gold-50 px-1 rounded">docs/contact-messages-setup.sql</code>{" "}
                  (setup order step 6) in the SQL Editor, then refresh.
                </p>
              ) : contacts.length === 0 ? (
                <p className="text-slate-500">No messages yet.</p>
              ) : (
                <ul className="space-y-4">
                  {contacts.map((c) => (
                    <li key={c.id} className="border border-slate-100 rounded-lg p-4 bg-slate-50/50">
                      <p className="text-sm font-semibold text-cloud-dusk">{c.email}</p>
                      <p className="text-slate-700 text-sm mt-2 whitespace-pre-wrap">{c.message}</p>
                      <p className="text-xs text-slate-400 mt-2">
                        {new Date(c.created_at).toLocaleString()}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {heldPosts.length > 0 && (
              <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  Older held discussion posts
                </h2>
                <p className="text-sm text-slate-600 mb-4">
                  Leftover from the old hold queue. New posts that fail the language filter are not
                  saved. Members see a warning instead. You can delete these.
                </p>
                <ul className="space-y-4">
                  {heldPosts.map((p) => (
                    <li key={p.id} className="border border-slate-100 rounded-lg p-4 bg-slate-50/50">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gold-800">
                        {p.hold_reason || "held"}
                      </p>
                      <p className="text-sm font-semibold text-cloud-dusk mt-1">
                        {p.author_email || "Unknown member"}
                      </p>
                      <p className="text-slate-700 text-sm mt-2 whitespace-pre-wrap">{p.body}</p>
                      <p className="text-xs text-slate-400 mt-2">
                        {new Date(p.created_at).toLocaleString()}
                      </p>
                      <AdminDeletePostButton
                        postId={p.id}
                        onDeleted={() =>
                          setHeldPosts((current) => current.filter((row) => row.id !== p.id))
                        }
                      />
                    </li>
                  ))}
                </ul>
              </section>
            )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}

function CapabilityCard({
  icon: Icon,
  title,
  desc,
  status,
  statusNote,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  status: "live" | "roadmap";
  statusNote: ReactNode;
}) {
  const live = status === "live";
  return (
    <li className="rounded-lg border border-slate-100 bg-slate-50/80 p-4 flex gap-3">
      <Icon className="w-5 h-5 text-gold-700 shrink-0 mt-0.5" aria-hidden />
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-slate-800 text-sm">{title}</h3>
          <span
            className={
              live
                ? "text-[10px] uppercase tracking-wide font-bold px-2 py-0.5 rounded-full bg-gold-200 text-gold-900"
                : "text-[10px] uppercase tracking-wide font-bold px-2 py-0.5 rounded-full bg-gold-50 text-gold-900 border border-gold-200/80"
            }
          >
            {live ? "Live" : "Roadmap"}
          </span>
        </div>
        <p className="text-slate-600 text-xs mt-1 leading-relaxed">{desc}</p>
        <p className="text-slate-500 text-xs mt-2">{statusNote}</p>
      </div>
    </li>
  );
}
