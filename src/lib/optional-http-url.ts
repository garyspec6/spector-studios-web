/** Empty is allowed. If a value is present, it must be an http(s) URL. */
export function optionalHttpUrlError(value: string, label: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return `Enter a full ${label} URL, including https://.`;
    }
  } catch {
    return `Enter a full ${label} URL, including https://.`;
  }
  return null;
}
