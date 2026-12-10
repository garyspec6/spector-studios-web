"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { Clock, FileUp } from "lucide-react";

interface VerifiedHourEntry {
  id: string;
  production_name: string | null;
  department: string | null;
  hours_worked: number;
  document_url: string | null;
  verified: boolean;
  created_at: string;
}

export default function HoursPage() {
  const { user, loading } = useAuth();
  const [entries, setEntries] = useState<VerifiedHourEntry[]>([]);
  const [productionName, setProductionName] = useState("");
  const [department, setDepartment] = useState("");
  const [hoursWorked, setHoursWorked] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      const supabase = createClient();
      supabase
        .from("verified_hours")
        .select("*")
        .eq("profile_id", user.id)
        .order("created_at", { ascending: false })
        .then(({ data }) => setEntries(data || []));
    }
  }, [user?.id, loading]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSubmitting(true);
    try {
      const supabase = createClient();
      let documentUrl: string | null = null;
      if (file) {
        const ext = file.name.split(".").pop();
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("call-sheets")
          .upload(path, file);
        if (uploadError) {
          throw new Error("File upload failed. Create a 'call-sheets' bucket in Supabase Storage if needed.");
        }
        const { data: urlData } = supabase.storage.from("call-sheets").getPublicUrl(path);
        documentUrl = urlData.publicUrl;
      }
      const { error: insertError } = await supabase.from("verified_hours").insert({
        profile_id: user.id,
        production_name: productionName || null,
        department: department || null,
        hours_worked: parseFloat(hoursWorked),
        document_url: documentUrl,
      });
      if (insertError) throw insertError;
      setProductionName("");
      setDepartment("");
      setHoursWorked("");
      setFile(null);
      const { data } = await supabase
        .from("verified_hours")
        .select("*")
        .eq("profile_id", user.id)
        .order("created_at", { ascending: false });
      setEntries(data || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to log hours");
    } finally {
      setSubmitting(false);
    }
  }

  const totalHours = entries.reduce((sum, e) => sum + Number(e.hours_worked), 0);
  const byDept = entries.reduce<Record<string, number>>((acc, e) => {
    const d = e.department || "Other";
    acc[d] = (acc[d] || 0) + Number(e.hours_worked);
    return acc;
  }, {});

  if (loading || !user) return null;

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2 flex items-center gap-2">
          <Clock className="w-8 h-8" />
          Verified Hours Tracker
        </h1>
        <p className="text-slate-600 mb-8">
          Log on-set hours for union applications (ACTRA, IATSE, and others). Call sheets can be from
          any set, but they must be signed. An admin verifies each upload before it counts on your
          profile.
        </p>

        {/* Summary */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
          <h2 className="font-semibold text-slate-800 mb-3">Summary</h2>
          <p className="text-2xl font-bold text-gold-600">{totalHours.toFixed(1)} hours total</p>
          {Object.keys(byDept).length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-100">
              <p className="text-sm font-medium text-slate-600 mb-2">By department</p>
              <ul className="space-y-1 text-sm text-slate-700">
                {Object.entries(byDept).map(([dept, hrs]) => (
                  <li key={dept}>{dept}: {hrs.toFixed(1)}h</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
          <h2 className="font-semibold text-slate-800 mb-4">Add hours</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Production name</label>
              <input
                type="text"
                value={productionName}
                onChange={(e) => setProductionName(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                placeholder="e.g. Feature Film ABC"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                placeholder="e.g. Camera, Production, Grip"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Hours worked *</label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={hoursWorked}
                onChange={(e) => setHoursWorked(e.target.value)}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
                placeholder="e.g. 12"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Call sheet / deal memo (optional)
              </label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gold-50 file:text-gold-700"
              />
              <p className="text-xs text-slate-500 mt-1">
                Upload a call sheet or deal memo as proof. Create the &quot;call-sheets&quot; bucket in Supabase Storage if upload fails.
              </p>
            </div>
          </div>
          {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="mt-4 px-6 py-2 rounded-lg bg-gold-500 text-white font-medium hover:bg-gold-600 disabled:opacity-60"
          >
            {submitting ? "Saving..." : "Log hours"}
          </button>
        </form>

        {/* Entries list */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-800 mb-4">Your entries</h2>
          {entries.length === 0 ? (
            <p className="text-slate-500">No hours logged yet. Add your first entry above.</p>
          ) : (
            <ul className="space-y-3">
              {entries.map((e) => (
                <li
                  key={e.id}
                  className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0"
                >
                  <div>
                    <p className="font-medium text-slate-800">{e.production_name || "Untitled"}</p>
                    <p className="text-sm text-slate-600">{e.department || "Department not listed"} · {e.hours_worked}h</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {e.document_url && (
                      <a
                        href={e.document_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gold-600 hover:text-gold-700"
                        title="View document"
                      >
                        <FileUp className="w-4 h-4" />
                      </a>
                    )}
                    {e.verified && (
                      <span className="text-xs px-2 py-0.5 rounded bg-gold-100 text-gold-800">Verified</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
