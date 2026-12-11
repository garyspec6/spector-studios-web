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
  return msg.includes("column") && msg.includes("does not exist");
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
