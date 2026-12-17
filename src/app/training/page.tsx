"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PlayCircle, CheckCircle, Clock, ExternalLink, Award } from "lucide-react";
import { isSetupGap } from "@/lib/supabase/missing";
import { canAccess, PUBLIC_MEMBERSHIP_PLANS } from "@/lib/membership-plans";

interface TrainingModule {
  id: string;
  name: string;
  description: string | null;
  youtube_url: string | null;
  points_awarded: number;
  sort_order: number;
}

const PARTNER_CERTS = [
  {
    name: "AODA free online training",
    description: "Accessibility training for Ontario. Complete on AODA, then upload your certificate here for admin approval.",
    href: "https://www.aoda.ca/free-online-training/",
  },
  {
    name: "Actsafe: Motion Picture Safety for Supervisors",
    description: "Workplace safety for motion picture supervisors. Partner certification through Actsafe.",
    href: "https://actsafe.ca/topic/supervisors/motion-picture-safety-for-supervisors-workshop/",
  },
];

const COMING_SOON = [
  {
    name: "Financial Literacy in Film and TV",
    description: "Budgets, rates, invoices, and how money moves on a production.",
  },
  {
    name: "Directing",
    description: "Working with cast and crew, blocking, and running a set.",
  },
  {
    name: "Producing",
    description: "Development, scheduling, and getting a shoot from plan to wrap.",
  },
  {
    name: "1st Assistant Director",
    description: "Call sheets, run-of-day, and keeping the floor on time.",
  },
  {
    name: "Production design",
    description: "Sets, props, and the look of the world on screen.",
  },
  {
    name: "Editing",
    description: "Assembly, pacing, and finishing a cut.",
  },
  {
    name: "Cinematography",
    description: "Camera, lighting, and covering a scene.",
  },
];

export default function TrainingPage() {
  const [modules, setModules] = useState<TrainingModule[]>([]);
  const [completedNames, setCompletedNames] = useState<Set<string>>(new Set());
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasInPersonWorkshop, setHasInPersonWorkshop] = useState(false);
  const { user, isAdmin, membershipTier } = useAuth();
  const canComplete = canAccess("training_complete", membershipTier, isAdmin);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data: mods } = await supabase
          .from("training_modules")
          .select("*")
          .order("sort_order");
        setModules(mods || []);
        if (user) {
          const { data: certs } = await supabase
            .from("certifications")
            .select("module_name")
            .eq("profile_id", user.id);
          setCompletedNames(new Set((certs || []).map((c) => c.module_name)));
          const { data: att, error: attErr } = await supabase
            .from("workshop_attendance")
            .select("id")
            .eq("profile_id", user.id)
            .eq("status", "approved")
            .limit(1);
          if (!attErr) setHasInPersonWorkshop((att || []).length > 0);
          else if (!isSetupGap(attErr)) console.warn("[training] workshop attendance", attErr.message);
        }
      } catch (e) {
        console.warn("[training] Could not load modules:", e);
      }
    }
    load();
  }, [user?.id]);

  async function handleComplete(module: TrainingModule) {
    if (!user) {
      router.push("/login");
      return;
    }
    setError(null);
    setCompletingId(module.id);
    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("complete_training_module", {
        p_module_id: module.id,
      });
      if (rpcError) throw rpcError;
      const result = data as { success: boolean; error?: string };
      if (!result.success) throw new Error(result.error || "Failed");
      setCompletedNames((prev) => new Set([...prev, module.name]));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to complete module");
    } finally {
      setCompletingId(null);
    }
  }

  function getEmbedUrl(url: string | null): string | null {
    if (!url) return null;
    if (url.includes("/embed/")) return url;
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : url;
  }

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2 flex items-center gap-2">
          <PlayCircle className="w-8 h-8" />
          Training Modules
        </h1>
        <p className="text-slate-600 mb-4">
          Video modules are on the way. Complete them when they go live to earn points and
          certifications. Upload partner certificates for admin approval.
        </p>
        <p className="text-slate-600 mb-8 rounded-xl border border-gold-200 bg-gold-50 px-4 py-3 text-sm">
          {hasInPersonWorkshop ? (
            <>
              You have an approved in-person workshop day, which counts toward film credit
              eligibility. Keep completing online modules. See{" "}
              <Link href="/workshops" className="font-semibold text-gold-800 hover:text-gold-900 underline underline-offset-2">
                Workshops
              </Link>
              .
            </>
          ) : (
            <>
              Film credit eligibility requires completing{" "}
              <strong className="text-cloud-dusk">one in-person workshop</strong> in addition to
              online modules. Claim a day you attended on{" "}
              <Link href="/workshops" className="font-semibold text-gold-800 hover:text-gold-900 underline underline-offset-2">
                Workshops
              </Link>
              .
            </>
          )}
        </p>

        <section className="mb-10">
          <h2 className="text-xl font-semibold text-cloud-dusk mb-3 flex items-center gap-2">
            <Award className="w-5 h-5 text-gold-600" aria-hidden />
            Partner certifications
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {PARTNER_CERTS.map((cert) => (
              <a
                key={cert.name}
                href={cert.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-gold-300 transition-colors"
              >
                <p className="font-semibold text-cloud-dusk">{cert.name}</p>
                <p className="text-slate-600 text-sm mt-2 leading-relaxed">{cert.description}</p>
                <p className="inline-flex items-center gap-1 text-gold-800 text-sm font-semibold mt-3">
                  Open training
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden />
                </p>
              </a>
            ))}
          </div>
        </section>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {modules.length > 0 && (
          <div className="space-y-8 mb-10">
            {modules.map((mod) => {
              const isCompleted = completedNames.has(mod.name);
              const embedUrl = getEmbedUrl(mod.youtube_url);
              return (
                <div
                  key={mod.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex justify-between items-start gap-4 mb-4">
                    <div>
                      <h2 className="text-xl font-semibold text-slate-800">{mod.name}</h2>
                      <p className="text-slate-600 text-sm mt-1">{mod.description}</p>
                      <p className="text-gold-600 text-sm mt-1 font-medium">
                        +{mod.points_awarded} points on completion
                      </p>
                    </div>
                    {isCompleted ? (
                      <span className="flex items-center gap-1 text-gold-700 shrink-0">
                        <CheckCircle className="w-5 h-5" />
                        Completed
                      </span>
                    ) : user && canComplete ? (
                      <button
                        onClick={() => handleComplete(mod)}
                        disabled={completingId === mod.id}
                        className="shrink-0 px-4 py-2 rounded-lg bg-gold-500 text-white font-medium hover:bg-gold-600 disabled:opacity-60"
                      >
                        {completingId === mod.id ? "Saving..." : "Mark as complete"}
                      </button>
                    ) : user ? (
                      PUBLIC_MEMBERSHIP_PLANS ? (
                        <Link
                          href="/payment?tier=creator"
                          className="shrink-0 px-4 py-2 rounded-lg border border-gold-300 bg-white text-gold-800 text-sm font-medium hover:bg-gold-50"
                        >
                          Unlock with Creator Membership
                        </Link>
                      ) : (
                        <span className="shrink-0 text-sm text-slate-600">
                          Included after admin approval
                        </span>
                      )
                    ) : (
                      <button
                        onClick={() => router.push("/login?next=/training")}
                        className="shrink-0 px-4 py-2 rounded-lg bg-slate-200 text-slate-700 font-medium hover:bg-slate-300"
                      >
                        Log in to complete
                      </button>
                    )}
                  </div>
                  {embedUrl && (
                    <div className="aspect-video rounded-lg overflow-hidden bg-cloud-deep">
                      <iframe
                        src={embedUrl}
                        title={mod.name}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          {COMING_SOON.map((mod) => (
            <article
              key={mod.name}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <h2 className="text-lg font-semibold text-cloud-dusk">{mod.name}</h2>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-full border border-gold-200 bg-gold-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-gold-800">
                  <Clock className="w-3.5 h-3.5" aria-hidden />
                  Coming soon
                </span>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed flex-1">{mod.description}</p>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
