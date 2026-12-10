export type ModerationVerdict = {
  action: "publish" | "hold";
  reason: "inappropriate" | "unrelated" | null;
  detail: string | null;
};

const ON_TOPIC = [
  "film",
  "movie",
  "cinema",
  "tv",
  "television",
  "set",
  "crew",
  "cast",
  "director",
  "directing",
  "producer",
  "producing",
  "editor",
  "editing",
  "camera",
  "cinematograph",
  "actor",
  "workshop",
  "training",
  "production",
  "call sheet",
  "lighting",
  "sound",
  "script",
  "aoda",
  "accessibility",
  "actsafe",
  "spector",
  "union",
  "actra",
  "iatse",
  "sag-aftra",
  "festival",
  "reel",
  "shot",
  "gaffer",
  "grip",
  "1st ad",
  "assistant director",
  "makeup",
  "wardrobe",
  "location",
  "permit",
  "hours",
  "certif",
];

const UNRELATED = [
  "crypto",
  "nft",
  "forex",
  "bitcoin",
  "casino",
  "sportsbook",
  "payday loan",
  "seo backlink",
  "weight loss pills",
  "onlyfans",
  "follow for follow",
  "buy followers",
  "cheap viagra",
];

const INAPPROPRIATE = [
  "kill yourself",
  "kys",
  "bomb threat",
  "child porn",
  "csam",
  "rape",
  "nigger",
  "faggot",
];

function includesPhrase(haystack: string, phrase: string): boolean {
  return haystack.includes(phrase);
}

export function moderateCommunityPost(raw: string): ModerationVerdict {
  const text = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (!text) {
    return { action: "hold", reason: "unrelated", detail: "empty" };
  }

  for (const phrase of INAPPROPRIATE) {
    if (includesPhrase(text, phrase)) {
      return { action: "hold", reason: "inappropriate", detail: "blocked_language" };
    }
  }

  const onTopicHits = ON_TOPIC.filter((w) => includesPhrase(text, w)).length;
  const unrelatedHits = UNRELATED.filter((w) => includesPhrase(text, w)).length;
  const urlCount = (text.match(/https?:\/\//g) || []).length;

  if (unrelatedHits > 0 && onTopicHits === 0) {
    return { action: "hold", reason: "unrelated", detail: "off_topic_keywords" };
  }

  if (urlCount >= 3 && onTopicHits === 0) {
    return { action: "hold", reason: "unrelated", detail: "link_dump" };
  }

  if (text.length > 80 && onTopicHits === 0 && unrelatedHits > 0) {
    return { action: "hold", reason: "unrelated", detail: "not_film_community" };
  }

  return { action: "publish", reason: null, detail: null };
}
