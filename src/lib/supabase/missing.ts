function rawMessage(err: unknown): string {
  if (err && typeof err === "object" && "message" in err && typeof (err as { message: unknown }).message === "string") {
    return (err as { message: string }).message;
  }
  if (err instanceof Error) return err.message;
  return "";
}

function errorCode(err: unknown): string {
  if (err && typeof err === "object" && "code" in err && typeof (err as { code: unknown }).code === "string") {
    return (err as { code: string }).code;
  }
  return "";
}

/** Table or view is not in this Supabase project yet. */
export function isMissingRelation(err: unknown): boolean {
  const code = errorCode(err);
  if (code === "42P01" || code === "PGRST205") return true;
  const msg = rawMessage(err).toLowerCase();
  return (
    msg.includes("could not find the table") ||
    msg.includes("schema cache") ||
    (msg.includes("does not exist") && (msg.includes("relation") || msg.includes("table")))
  );
}

export function isMissingColumn(err: unknown): boolean {
  const code = errorCode(err);
  if (code === "42703" || code === "PGRST204") return true;
  const msg = rawMessage(err).toLowerCase();
  return (
    (msg.includes("column") && msg.includes("does not exist")) ||
    (msg.includes("schema cache") && msg.includes("column"))
  );
}

/** Best-effort column name from PostgREST/Postgres missing-column errors. */
export function missingColumnName(err: unknown): string | null {
  const parts: string[] = [rawMessage(err)];
  if (err && typeof err === "object") {
    for (const key of ["details", "hint"] as const) {
      const value = (err as Record<string, unknown>)[key];
      if (typeof value === "string") parts.push(value);
    }
  }
  const text = parts.join(" ");
  const quoted = text.match(/['"]([A-Za-z_][A-Za-z0-9_]*)['"]/);
  if (quoted?.[1] && quoted[1].toLowerCase() !== "profiles") return quoted[1];
  const columnOf = text.match(/column\s+([A-Za-z_][A-Za-z0-9_]*)\s+(?:of|does)/i);
  return columnOf?.[1] ?? null;
}

export function isMissingRpc(err: unknown): boolean {
  const code = errorCode(err);
  if (code === "PGRST202" || code === "42883") return true;
  const msg = rawMessage(err).toLowerCase();
  return msg.includes("could not find the function");
}

export function isSetupGap(err: unknown): boolean {
  return isMissingRelation(err) || isMissingColumn(err) || isMissingRpc(err);
}
