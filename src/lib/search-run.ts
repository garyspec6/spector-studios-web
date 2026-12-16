import { searchDocs, type SearchHit } from "@/lib/search";
import { buildStaticDocuments } from "@/lib/search-static";
import { fetchLiveDocuments } from "@/lib/search-live";

export async function runSearch(query: string, limit = 50): Promise<SearchHit[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const staticDocs = buildStaticDocuments();
  let liveDocs = { docs: [] as ReturnType<typeof buildStaticDocuments>, liveFunding: false };
  try {
    liveDocs = await fetchLiveDocuments();
  } catch {
    liveDocs = { docs: [], liveFunding: false };
  }

  const docs = liveDocs.liveFunding
    ? staticDocs.filter((doc) => doc.kind !== "funding").concat(liveDocs.docs)
    : staticDocs.concat(liveDocs.docs);

  return searchDocs(docs, trimmed, limit);
}
