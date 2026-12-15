export const LISTEN_PREFS_KEY = "ss-listen-prefs";
export const LISTEN_HIGHLIGHT = "listen-current";
export const LISTEN_MAX_CHARS = 180;

export type ListenPrefs = {
  rate: number;
  voiceURI: string;
};

export type ListenPiece = {
  text: string;
  start: number;
  end: number;
};

const SKIP_TAGS = new Set([
  "NAV",
  "FOOTER",
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "SVG",
  "CANVAS",
  "IFRAME",
  "AUDIO",
  "VIDEO",
  "TEMPLATE",
]);

const FIELD_SKIP = new Set(["password", "hidden", "file", "submit", "button", "reset", "image"]);

export function speechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function";
}

export function loadListenPrefs(): ListenPrefs {
  try {
    const raw = localStorage.getItem(LISTEN_PREFS_KEY);
    if (!raw) return { rate: 1, voiceURI: "" };
    const parsed = JSON.parse(raw) as Partial<ListenPrefs>;
    const rate = Number(parsed.rate);
    return {
      rate: rate >= 0.5 && rate <= 2 ? rate : 1,
      voiceURI: typeof parsed.voiceURI === "string" ? parsed.voiceURI : "",
    };
  } catch {
    return { rate: 1, voiceURI: "" };
  }
}

export function saveListenPrefs(prefs: ListenPrefs): void {
  try {
    localStorage.setItem(LISTEN_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    /* ignore quota */
  }
}

export function shouldSkipElement(el: Element): boolean {
  if (el.hasAttribute("data-listen-ignore")) return true;
  if (el.closest("[data-listen-ignore]")) return true;
  if (SKIP_TAGS.has(el.tagName)) return true;
  if (el.getAttribute("aria-hidden") === "true") return true;
  if (el.hasAttribute("hidden")) return true;
  const role = el.getAttribute("role");
  if (
    role === "navigation" ||
    role === "contentinfo" ||
    role === "banner" ||
    role === "presentation" ||
    role === "none"
  ) {
    return true;
  }
  if (typeof window === "undefined") return false;
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return true;
  return false;
}

function accessibleName(el: HTMLElement): string {
  const labelled = el.getAttribute("aria-label");
  if (labelled) return labelled.trim();
  if (el.id) {
    const byFor = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
    if (byFor) return (byFor.textContent || "").replace(/\s+/g, " ").trim();
  }
  const wrap = el.closest("label");
  if (wrap) return (wrap.textContent || "").replace(/\s+/g, " ").trim();
  return (el.getAttribute("placeholder") || "").trim();
}

function fieldAnnouncement(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): string {
  if (el instanceof HTMLInputElement && FIELD_SKIP.has(el.type)) return "";
  const name = accessibleName(el);
  if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
    const state = el.checked ? "selected" : "not selected";
    return name ? `${name}: ${state}` : state;
  }
  let value = "";
  if (el instanceof HTMLSelectElement) {
    value = el.selectedOptions[0]?.text?.trim() || "";
  } else {
    value = (el.value || "").trim();
  }
  if (name && value) return `${name}: ${value}`;
  return name || value;
}

function isField(node: Node): node is HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement {
  return node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement || node instanceof HTMLSelectElement;
}

function walk(root: Element, visit: (node: Node) => void): void {
  const tree = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as Element;
        if (shouldSkipElement(el)) return NodeFilter.FILTER_REJECT;
        if (isField(el)) return NodeFilter.FILTER_ACCEPT;
        return NodeFilter.FILTER_SKIP;
      }
      const parent = node.parentElement;
      if (!parent || shouldSkipElement(parent)) return NodeFilter.FILTER_REJECT;
      if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let current: Node | null = tree.nextNode();
  while (current) {
    visit(current);
    current = tree.nextNode();
  }
}

export function pageRoot(): HTMLElement {
  return (
    document.querySelector("main") ||
    (document.querySelector("[role='main']") as HTMLElement | null) ||
    document.body
  );
}

type Span = { node: Text; start: number; end: number };

function collectSource(root: HTMLElement): { text: string; spans: Span[] } {
  const spans: Span[] = [];
  let text = "";
  const seenFields = new Set<Element>();

  function append(chunk: string, node: Text | null) {
    const clean = chunk.replace(/\s+/g, " ");
    if (!clean.trim()) return;
    if (text && !text.endsWith(" ")) {
      text += " ";
    }
    const start = text.length;
    text += clean.trim();
    const end = text.length;
    if (node) spans.push({ node, start, end });
  }

  walk(root, (node) => {
    if (isField(node)) {
      if (seenFields.has(node)) return;
      seenFields.add(node);
      append(fieldAnnouncement(node), null);
      return;
    }
    const parent = node.parentElement;
    if (!parent) return;
    const field = parent.closest("input, textarea, select");
    if (field) {
      if (seenFields.has(field)) return;
      seenFields.add(field);
      append(fieldAnnouncement(field as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement), null);
      return;
    }
    if (parent.closest("label") && parent.closest("label")?.querySelector("input, textarea, select")) {
      return;
    }
    append(node.nodeValue || "", node as Text);
  });

  document.querySelectorAll("input, textarea, select").forEach((el) => {
    if (!(el instanceof HTMLElement) || !root.contains(el) || seenFields.has(el)) return;
    if (shouldSkipElement(el)) return;
    const line = fieldAnnouncement(el as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement);
    if (line) append(line, null);
  });

  return { text: text.trim(), spans };
}

function splitForSpeech(text: string): { text: string; start: number; end: number }[] {
  const pieces: { text: string; start: number; end: number }[] = [];
  const re = /[^.!?]+(?:[.!?]+["']?|$)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text))) {
    const sentence = match[0].trim();
    if (!sentence) continue;
    const sentenceStart = match.index + match[0].indexOf(sentence);
    if (sentence.length <= LISTEN_MAX_CHARS) {
      pieces.push({ text: sentence, start: sentenceStart, end: sentenceStart + sentence.length });
      continue;
    }
    const words = sentence.split(" ");
    let buf = "";
    let bufStart = sentenceStart;
    let offset = sentenceStart;
    for (const word of words) {
      const next = buf ? `${buf} ${word}` : word;
      if (next.length > LISTEN_MAX_CHARS && buf) {
        pieces.push({ text: buf, start: bufStart, end: bufStart + buf.length });
        buf = word;
        bufStart = offset + 1;
      } else {
        if (!buf) bufStart = offset;
        buf = next;
      }
      offset += word.length + 1;
    }
    if (buf) pieces.push({ text: buf, start: bufStart, end: bufStart + buf.length });
  }
  return pieces;
}

function rangeFromOffsets(spans: Span[], start: number, end: number): Range | null {
  if (start < 0 || end <= start || spans.length === 0) return null;
  let startNode: Text | null = null;
  let startOff = 0;
  let endNode: Text | null = null;
  let endOff = 0;
  for (const span of spans) {
    if (!startNode && end > span.start && start < span.end) {
      startNode = span.node;
      startOff = Math.max(0, start - span.start);
    }
    if (start < span.end && end > span.start) {
      endNode = span.node;
      endOff = Math.min(span.node.data.length, end - span.start);
    }
  }
  if (!startNode || !endNode) return null;
  try {
    const range = document.createRange();
    range.setStart(startNode, Math.min(startOff, startNode.data.length));
    range.setEnd(endNode, Math.min(endOff, endNode.data.length));
    return range.collapsed ? null : range;
  } catch {
    return null;
  }
}

export function extractPagePieces(): { pieces: ListenPiece[]; spans: Span[] } {
  const root = pageRoot();
  const { text, spans } = collectSource(root);
  const pieces = splitForSpeech(text);
  return { pieces, spans };
}

export function extractSelectionPieces(): { pieces: ListenPiece[]; spans: Span[]; range: Range | null } | null {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
  const raw = sel.toString().replace(/\s+/g, " ").trim();
  if (!raw) return null;
  const range = sel.getRangeAt(0).cloneRange();
  const pieces = splitForSpeech(raw);
  return { pieces, spans: [], range };
}

export function rangeForPiece(spans: Span[], piece: ListenPiece, fallback: Range | null): Range | null {
  return rangeFromOffsets(spans, piece.start, piece.end) || fallback;
}

export function setListenHighlight(range: Range | null): void {
  const css = window.CSS as typeof CSS & {
    highlights?: { set: (name: string, value: unknown) => void; delete: (name: string) => void };
  };
  if (!css.highlights) return;
  try {
    css.highlights.delete(LISTEN_HIGHLIGHT);
    const HighlightCtor = (window as unknown as { Highlight?: new (value: Range) => unknown }).Highlight;
    if (range && typeof HighlightCtor === "function") {
      css.highlights.set(LISTEN_HIGHLIGHT, new HighlightCtor(range));
    }
  } catch {
    /* Highlight API missing */
  }
}

export function clearListenHighlight(): void {
  setListenHighlight(null);
}

export function pickVoice(voices: SpeechSynthesisVoice[], preferredURI: string): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const byUri = voices.find((v) => v.voiceURI === preferredURI);
  if (byUri) return byUri;
  const enCa = voices.find((v) => v.lang.toLowerCase().startsWith("en-ca"));
  if (enCa) return enCa;
  const en = voices.find((v) => v.lang.toLowerCase().startsWith("en"));
  return en || voices[0];
}

export const LISTEN_RATES = [
  { value: 0.75, label: "0.75x" },
  { value: 1, label: "1x" },
  { value: 1.25, label: "1.25x" },
  { value: 1.5, label: "1.5x" },
];
