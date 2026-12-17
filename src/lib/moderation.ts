export type ModerationVerdict = {
  action: "publish" | "reject";
  reason: "inappropriate" | "unrelated" | null;
  detail: string | null;
  message: string | null;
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

/** Whole words. Keep in sync with language-filter-setup.sql */
const BLOCKED_WORDS = [
  "fuck",
  "fucking",
  "fucked",
  "fucker",
  "motherfucker",
  "fck",
  "fuk",
  "shit",
  "bullshit",
  "bitch",
  "bastard",
  "asshole",
  "arsehole",
  "cunt",
  "dick",
  "pussy",
  "cocksucker",
  "whore",
  "slut",
  "nigger",
  "nigga",
  "faggot",
  "retard",
  "retarded",
  "tranny",
  "rape",
  "rapist",
  "porn",
  "porno",
  "csam",
  "pedo",
  "paedo",
  "pedophile",
  "nazi",
  "kys",
];

/** Multi-word phrases. Keep in sync with language-filter-setup.sql */
const BLOCKED_PHRASES = [
  "kill yourself",
  "bomb threat",
  "child porn",
  "child pornography",
];

export const BLOCKED_LANGUAGE_MESSAGE =
  "This text cannot be saved. Please remove blocked language and try again.";

export const DISCUSSION_BLOCKED_MESSAGE =
  "This post was not published. Please remove blocked language and try again.";

export const DISCUSSION_OFF_TOPIC_MESSAGE =
  "This post was not published. Keep discussions on film, crew, training, and production.";

function includesPhrase(haystack: string, phrase: string): boolean {
  return haystack.includes(phrase);
}

export function normalizeMemberText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[@]/g, "a")
    .replace(/[0]/g, "o")
    .replace(/[1!]/g, "i")
    .replace(/[3]/g, "e")
    .replace(/[4]/g, "a")
    .replace(/[5$]/g, "s")
    .replace(/[*._']/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function memberTextIsBlocked(raw: string | null | undefined): boolean {
  const text = normalizeMemberText(raw || "");
  if (!text) return false;
  for (const phrase of BLOCKED_PHRASES) {
    if (includesPhrase(text, phrase)) return true;
  }
  const padded = ` ${text} `;
  for (const word of BLOCKED_WORDS) {
    const re = new RegExp(`(?:^|\\s)${escapeRegExp(word)}(?:s|es|ed|ing)?(?:$|\\s)`);
    if (re.test(padded)) return true;
  }
  return false;
}

export function blockedLanguageMessage(): string {
  return BLOCKED_LANGUAGE_MESSAGE;
}

export function rejectIfBlocked(...parts: Array<string | null | undefined>): string | null {
  if (parts.some((part) => memberTextIsBlocked(part))) return BLOCKED_LANGUAGE_MESSAGE;
  return null;
}

export function publicTextAllowed(...parts: Array<string | null | undefined>): boolean {
  return !parts.some((part) => memberTextIsBlocked(part));
}

export function isModerationWarningText(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("blocked language") ||
    lower.includes("was not published") ||
    lower.includes("cannot be saved")
  );
}

export function isBlockedLanguageError(err: unknown): boolean {
  const message =
    err && typeof err === "object" && "message" in err && typeof (err as { message: unknown }).message === "string"
      ? (err as { message: string }).message
      : err instanceof Error
        ? err.message
        : "";
  return message.toLowerCase().includes("blocked_language");
}

export function moderateCommunityPost(raw: string): ModerationVerdict {
  const text = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (!text) {
    return {
      action: "reject",
      reason: "unrelated",
      detail: "empty",
      message: DISCUSSION_OFF_TOPIC_MESSAGE,
    };
  }

  if (memberTextIsBlocked(raw)) {
    return {
      action: "reject",
      reason: "inappropriate",
      detail: "blocked_language",
      message: DISCUSSION_BLOCKED_MESSAGE,
    };
  }

  const onTopicHits = ON_TOPIC.filter((w) => includesPhrase(text, w)).length;
  const unrelatedHits = UNRELATED.filter((w) => includesPhrase(text, w)).length;
  const urlCount = (text.match(/https?:\/\//g) || []).length;

  if (unrelatedHits > 0 && onTopicHits === 0) {
    return {
      action: "reject",
      reason: "unrelated",
      detail: "off_topic_keywords",
      message: DISCUSSION_OFF_TOPIC_MESSAGE,
    };
  }

  if (urlCount >= 3 && onTopicHits === 0) {
    return {
      action: "reject",
      reason: "unrelated",
      detail: "link_dump",
      message: DISCUSSION_OFF_TOPIC_MESSAGE,
    };
  }

  if (text.length > 80 && onTopicHits === 0 && unrelatedHits > 0) {
    return {
      action: "reject",
      reason: "unrelated",
      detail: "not_film_community",
      message: DISCUSSION_OFF_TOPIC_MESSAGE,
    };
  }

  return { action: "publish", reason: null, detail: null, message: null };
}
