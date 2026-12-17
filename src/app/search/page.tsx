import Link from "next/link";
import type { Metadata } from "next";
import { highlightParts, type SearchCategory, type SearchHit } from "@/lib/search";
import { runSearch } from "@/lib/search-run";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search | Spector Studios",
  description: "Search pages, funding, training, workshops, jobs, and more on Spector Studios.",
};

const CATEGORY_ORDER: SearchCategory[] = [
  "Pages",
  "Funding",
  "Training",
  "Workshops",
  "Resources",
  "Directory",
  "Jobs",
  "Equipment",
  "Blog",
  "Venues",
  "Partners",
];

function Highlighted({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlightParts(text, query).map((part, index) =>
        part.match ? (
          <mark key={index} className="bg-gold-100 text-inherit rounded-sm px-0.5">
            {part.text}
          </mark>
        ) : (
          <span key={index}>{part.text}</span>
        )
      )}
    </>
  );
}

function groupHits(hits: SearchHit[]): { category: SearchCategory; hits: SearchHit[] }[] {
  const buckets = new Map<SearchCategory, SearchHit[]>();
  for (const hit of hits) {
    const list = buckets.get(hit.category) || [];
    list.push(hit);
    buckets.set(hit.category, list);
  }
  return CATEGORY_ORDER.filter((category) => buckets.has(category)).map((category) => ({
    category,
    hits: buckets.get(category) || [],
  }));
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q || "").trim();
  const results = query ? await runSearch(query, 50) : [];
  const groups = groupHits(results);

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">Search</h1>
        {!query ? (
          <div className="mt-6 surface-card p-6 sm:p-8">
            <p className="text-slate-600 leading-relaxed">
              Type a word in the search bar to find pages, funding, training, workshops, members,
              jobs, and equipment.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {[
                { href: "/training", label: "Training" },
                { href: "/funding", label: "Funding" },
                { href: "/workshops", label: "Workshops" },
                { href: "/directory", label: "Directory" },
                { href: "/jobs", label: "Jobs" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex px-3 py-1.5 rounded-full border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:border-gold-300 hover:text-cloud-dusk"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : results.length === 0 ? (
          <div className="mt-6 surface-card p-6 sm:p-8">
            <p className="text-cloud-dusk font-semibold">No matches</p>
            <p className="text-slate-600 mt-2 leading-relaxed">
              Nothing matched “{query}”. Try another word, or browse Training, Funding, or Workshops.
            </p>
            <p className="mt-4 text-sm">
              <Link href="/training" className="font-medium text-gold-800 hover:underline">
                Training
              </Link>
              {" · "}
              <Link href="/funding" className="font-medium text-gold-800 hover:underline">
                Funding
              </Link>
              {" · "}
              <Link href="/workshops" className="font-medium text-gold-800 hover:underline">
                Workshops
              </Link>
            </p>
          </div>
        ) : (
          <>
            <p className="text-slate-600 mb-8" aria-live="polite">
              {results.length} {results.length === 1 ? "match" : "matches"} for “{query}”
            </p>
            <div className="space-y-8">
              {groups.map((group) => (
                <section key={group.category} aria-labelledby={`search-${group.category}`}>
                  <h2
                    id={`search-${group.category}`}
                    className="text-sm font-semibold uppercase tracking-wide text-gold-800 mb-3"
                  >
                    {group.category}
                  </h2>
                  <ul className="space-y-3">
                    {group.hits.map((hit) => (
                      <li key={hit.id}>
                        <Link
                          href={hit.href}
                          className="block surface-card p-4 sm:p-5 hover:border-gold-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                        >
                          <p className="font-semibold text-cloud-dusk">
                            <Highlighted text={hit.title} query={query} />
                          </p>
                          {hit.snippet ? (
                            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                              <Highlighted text={hit.snippet} query={query} />
                            </p>
                          ) : null}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
