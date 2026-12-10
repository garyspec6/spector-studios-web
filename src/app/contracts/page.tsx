"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import Link from "next/link";
import { FileSignature, Shield } from "lucide-react";

export default function ContractsAdminPage() {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
      return;
    }
    if (!loading && user && !isAdmin) {
      router.replace("/");
    }
  }, [user, loading, isAdmin, router]);

  if (loading || !user || !isAdmin) {
    return (
      <main className="pt-32 pb-16 px-4 min-h-screen">
        <p className="text-center text-slate-600">Loading…</p>
      </main>
    );
  }

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-3xl mx-auto surface-card p-8 sm:p-10">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2 flex items-center gap-2">
          <FileSignature className="w-8 h-8 text-gold-600" />
          Course contracts
        </h1>
        <p className="flex items-center gap-2 text-gold-800 text-sm font-medium mb-6">
          <Shield className="w-4 h-4" />
          Admin only — not shown in public navigation
        </p>
        <p className="text-slate-600 leading-relaxed mb-4">
          This area is reserved for issuing and tracking agreements when people enroll in courses or
          workshops. When automation is enabled, contracts can be sent automatically after signup or
          approval (e-sign or email PDF, depending on integration).
        </p>
        <ul className="list-disc list-inside text-slate-600 space-y-2 mb-8">
          <li>Template library and merge fields (name, course, date) will live here.</li>
          <li>Triggers: new enrollment, payment confirmed, or admin manual send.</li>
          <li>Audit log of sent and signed documents.</li>
        </ul>
        <p className="text-slate-500 text-sm mb-6">
          Implementation connects to your chosen provider (e.g. DocuSign, native PDF, or transactional
          email). Until then, use the admin dashboard to track members and outbound mail manually.
        </p>
        <Link
          href="/admin"
          className="inline-flex rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold py-3 px-5 hover:from-gold-400 hover:to-gold-500 transition-colors shadow-md shadow-gold-900/15"
        >
          Back to admin dashboard
        </Link>
      </div>
    </main>
  );
}
