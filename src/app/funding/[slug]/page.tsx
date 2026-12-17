import type { Metadata } from "next";
import FundingDetailView from "@/components/funding/FundingDetailView";
import { FUNDING_SEED } from "@/lib/funding-seed";

export function generateStaticParams() {
  return FUNDING_SEED.map((row) => ({ slug: row.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const row = FUNDING_SEED.find((item) => item.slug === slug);
  return {
    title: row ? `${row.title} | Spector Studios` : "Funding listing | Spector Studios",
    description: row?.description.slice(0, 160) || "Canadian film funding opportunity details.",
  };
}

export default async function FundingDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <FundingDetailView slug={slug} />
      </div>
    </main>
  );
}
