"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Briefcase } from "lucide-react";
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
import type { JobPost } from "@/lib/jobs";

export default function JobBoard() {
  const { user, loading, isAdmin, membershipTier } = useAuth();
  const [setupRequired, setSetupRequired] = useState(false);
  const [jobs, setJobs] = useState<JobPost[]>([]);
  const [mine, setMine] = useState<JobPost[]>([]);
  const [title, setTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("");
  const [contactMethod, setContactMethod] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const canPost = canAccess("post_jobs", membershipTier, isAdmin);

  async function load(userId?: string) {
    const supabase = createClient();
    const publicRes = await supabase
      .from("job_posts")
      .select("id, profile_id, title, company_name, description, city, contact_method, status, created_at")
      .eq("status", "published")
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
    setJobs(
      ((publicRes.data || []) as JobPost[]).filter((job) =>
        publicTextAllowed(job.title, job.company_name, job.description, job.city, job.contact_method)
      )
    );
    if (userId) {
      const mineRes = await supabase
        .from("job_posts")
        .select("id, profile_id, title, company_name, description, city, contact_method, status, created_at")
        .eq("profile_id", userId)
        .order("created_at", { ascending: false });
      if (!mineRes.error) setMine((mineRes.data || []) as JobPost[]);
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
    const blocked = rejectIfBlocked(title, companyName, description, city, contactMethod);
    if (blocked) {
      setError(blocked);
      return;
    }
    setSubmitting(true);
    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("submit_job_post", {
        p_title: title.trim(),
        p_company_name: companyName.trim(),
        p_description: description.trim(),
        p_city: city.trim() || null,
        p_contact_method: contactMethod.trim(),
      });
      if (rpcError) {
        if (isBlockedLanguageError(rpcError)) throw new Error(blockedLanguageMessage());
        if (isSetupGap(rpcError)) {
          throw new Error("Job posts are setting up. Run tier-access-setup.sql in the Supabase SQL Editor, then refresh.");
        }
        throw rpcError;
      }
      const result = data as { success?: boolean; error?: string };
      if (!result?.success) throw new Error(result?.error || "Could not save this job.");
      setTitle("");
      setCompanyName("");
      setDescription("");
      setCity("");
      setContactMethod("");
      setMessage("Job posted. It is visible on this page now.");
      await load(user.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not save this job.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="space-y-8">
      {setupRequired ? (
        <p className="text-slate-600 text-sm">
          Setting up. Run tier-access-setup.sql in the Supabase SQL Editor, then refresh. You can still
          read Payment Tiers and sign up.
        </p>
      ) : (
        <>
          {jobs.length === 0 ? (
            <p className="text-slate-500 text-sm">No open jobs yet.</p>
          ) : (
            <ul className="space-y-4">
              {jobs.map((job) => (
                <li key={job.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start gap-3">
                    <Briefcase className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" aria-hidden />
                    <div>
                      <p className="font-semibold text-cloud-dusk">{job.title}</p>
                      <p className="text-sm text-slate-600">
                        {job.company_name}
                        {job.city ? ` · ${job.city}` : ""}
                      </p>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">{job.description}</p>
                      <p className="text-xs text-slate-500 mt-2">Contact: {job.contact_method}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {loading ? (
            <p className="text-slate-500 text-sm">Loading...</p>
          ) : !user ? (
            <p className="text-slate-600 text-sm">
              <Link href="/login?next=/jobs" className="text-gold-800 font-semibold hover:underline">
                Log in
              </Link>{" "}
              with Industry / Company to post a job.
            </p>
          ) : !canPost ? (
            <UpgradePrompt feature="post_jobs" />
          ) : (
            <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <h2 className="font-semibold text-slate-800">Post a job</h2>
                <p className="text-slate-500 text-sm mt-1">Industry / Company listings go live right away.</p>
              </div>
              <div>
                <label htmlFor="jobTitle" className="block text-sm font-medium text-slate-700 mb-1">
                  Role title
                </label>
                <input
                  id="jobTitle"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                  placeholder="e.g. 1st Assistant Director"
                />
              </div>
              <div>
                <label htmlFor="jobCompany" className="block text-sm font-medium text-slate-700 mb-1">
                  Company
                </label>
                <input
                  id="jobCompany"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="jobDesc" className="block text-sm font-medium text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  id="jobDesc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  rows={4}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                />
              </div>
              <div>
                <label htmlFor="jobCity" className="block text-sm font-medium text-slate-700 mb-1">
                  City
                </label>
                <input
                  id="jobCity"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                  placeholder="e.g. Toronto"
                />
              </div>
              <div>
                <label htmlFor="jobContact" className="block text-sm font-medium text-slate-700 mb-1">
                  Contact method
                </label>
                <input
                  id="jobContact"
                  value={contactMethod}
                  onChange={(e) => setContactMethod(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                  placeholder="Email or form link"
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
              {mine.length > 0 && (
                <div className="sm:col-span-2">
                  <p className="text-sm font-medium text-slate-700 mb-2">Your posts</p>
                  <ul className="space-y-1 text-sm text-slate-600">
                    {mine.map((job) => (
                      <li key={job.id}>
                        {job.title} · {job.status}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 rounded-lg bg-gold-500 text-white font-medium hover:bg-gold-600 disabled:opacity-60"
                >
                  {submitting ? "Posting..." : "Post job"}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  );
}
