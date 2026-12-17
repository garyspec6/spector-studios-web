import type { Metadata } from "next";
import JobBoard from "@/components/jobs/JobBoard";

export const metadata: Metadata = {
  title: "Jobs | Spector Studios",
  description: "Open production jobs posted by Industry / Company members.",
};

export default function JobsPage() {
  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">Jobs</h1>
        <p className="text-slate-600 mb-8">
          Open roles from Industry / Company members. Anyone can read listings. Posting a job needs
          Industry / Company.
        </p>
        <JobBoard />
      </div>
    </main>
  );
}
