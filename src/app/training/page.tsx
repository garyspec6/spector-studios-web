"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { PlayCircle, CheckCircle } from "lucide-react";

interface TrainingModule {
  id: string;
  name: string;
  description: string | null;
  youtube_url: string | null;
  points_awarded: number;
  sort_order: number;
}

export default function TrainingPage() {
  const [modules, setModules] = useState<TrainingModule[]>([]);
  const [completedNames, setCompletedNames] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    async function load() {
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
      }
      setLoading(false);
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

  if (loading) {
    return (
      <main className="pt-32 pb-16 px-4 min-h-screen">
        <div className="max-w-4xl mx-auto">
          <p className="text-slate-600">Loading training modules...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2 flex items-center gap-2">
          <PlayCircle className="w-8 h-8" />
          Training Modules
        </h1>
        <p className="text-slate-600 mb-8">
          Complete modules to earn points and improve your ranking in the directory.
        </p>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {modules.length === 0 ? (
          <div className="rounded-xl border border-gold-200 bg-gold-50 p-6 text-gold-800">
            <p className="font-medium">No modules yet</p>
            <p className="text-sm mt-1">
              Run <code className="bg-gold-100 px-1 rounded">supabase/training-modules-setup.sql</code> in
              the Supabase SQL Editor to add training modules.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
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
                    ) : user ? (
                      <button
                        onClick={() => handleComplete(mod)}
                        disabled={completingId === mod.id}
                        className="shrink-0 px-4 py-2 rounded-lg bg-gold-500 text-white font-medium hover:bg-gold-600 disabled:opacity-60"
                      >
                        {completingId === mod.id ? "Saving..." : "Mark as complete"}
                      </button>
                    ) : (
                      <button
                        onClick={() => router.push("/login")}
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
      </div>
    </main>
  );
}
