export type SearchCategory =
  | "Pages"
  | "Funding"
  | "Training"
  | "Workshops"
  | "Resources"
  | "Directory"
  | "Jobs"
  | "Equipment"
  | "Blog"
  | "Venues"
  | "Partners";

export type SearchDoc = {
  id: string;
  href: string;
  title: string;
  body: string;
  category: SearchCategory;
  kind: string;
};

export type SearchHit = {
  id: string;
  href: string;
  title: string;
  category: SearchCategory;
  snippet: string;
  score: number;
};

export function queryTokens(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[^a-z0-9]+/i)
    .map((token) => token.trim())
    .filter((token) => token.length > 0);
}

export function haystack(doc: SearchDoc): string {
  return `${doc.title} ${doc.category} ${doc.body}`.toLowerCase();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function makeSnippet(text: string, tokens: string[], max = 180): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const lower = clean.toLowerCase();
  let index = -1;
  for (const token of tokens) {
    const found = lower.indexOf(token);
    if (found >= 0 && (index < 0 || found < index)) index = found;
  }
  if (index < 0) {
    return clean.length > max ? `${clean.slice(0, max).trim()}…` : clean;
  }
  const start = Math.max(0, index - 40);
  const end = Math.min(clean.length, start + max);
  const slice = clean.slice(start, end).trim();
  const prefix = start > 0 ? "…" : "";
  const suffix = end < clean.length ? "…" : "";
  return `${prefix}${slice}${suffix}`;
}

export function searchDocs(docs: SearchDoc[], query: string, limit = 50): SearchHit[] {
  const tokens = queryTokens(query);
  if (!tokens.length) return [];

  const hits: SearchHit[] = [];
  for (const doc of docs) {
    const title = doc.title.toLowerCase();
    const hay = haystack(doc);
    if (!tokens.every((token) => hay.includes(token))) continue;

    let score = 0;
    const joined = tokens.join(" ");
    if (title === joined) score += 120;
    else if (title.startsWith(joined)) score += 90;
    else if (title.includes(joined)) score += 70;

    for (const token of tokens) {
      if (title === token) score += 50;
      else if (title.startsWith(token)) score += 32;
      else if (title.includes(token)) score += 22;
      if (doc.category.toLowerCase().includes(token)) score += 8;
      const bodyHits = hay.split(token).length - 1;
      score += Math.min(12, bodyHits * 3);
    }

    hits.push({
      id: doc.id,
      href: doc.href,
      title: doc.title,
      category: doc.category,
      snippet: makeSnippet(`${doc.title}. ${doc.body}`, tokens),
      score,
    });
  }

  hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, "en"));
  return hits.slice(0, limit);
}

export function highlightParts(text: string, query: string): { text: string; match: boolean }[] {
  const tokens = Array.from(new Set(queryTokens(query))).sort((a, b) => b.length - a.length);
  if (!tokens.length || !text) return [{ text, match: false }];
  const re = new RegExp(`(${tokens.map(escapeRegExp).join("|")})`, "ig");
  const parts: { text: string; match: boolean }[] = [];
  let last = 0;
  let found: RegExpExecArray | null;
  while ((found = re.exec(text))) {
    if (found.index > last) parts.push({ text: text.slice(last, found.index), match: false });
    parts.push({ text: found[0], match: true });
    last = found.index + found[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), match: false });
  return parts.length ? parts : [{ text, match: false }];
}
