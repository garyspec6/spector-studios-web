import { paymentPath, type PaidMembershipTier } from "@/lib/membership-plans";

export async function startMembershipCheckout(
  tier: PaidMembershipTier
): Promise<{ ok: true; url: string } | { ok: false; status: number; error: string }> {
  const res = await fetch("/api/membership/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tier }),
  });
  let data: { url?: string; error?: string } = {};
  try {
    data = (await res.json()) as { url?: string; error?: string };
  } catch {
    data = {};
  }
  if (res.ok && data.url) return { ok: true, url: data.url };
  return {
    ok: false,
    status: res.status,
    error: data.error || "Checkout could not start.",
  };
}

export async function openMembershipPortal(): Promise<
  { ok: true; url: string } | { ok: false; status: number; error: string }
> {
  const res = await fetch("/api/membership/portal", { method: "POST" });
  let data: { url?: string; error?: string } = {};
  try {
    data = (await res.json()) as { url?: string; error?: string };
  } catch {
    data = {};
  }
  if (res.ok && data.url) return { ok: true, url: data.url };
  return {
    ok: false,
    status: res.status,
    error: data.error || "Billing could not open.",
  };
}

export function fallbackPaymentHref(tier: PaidMembershipTier): string {
  return paymentPath(tier);
}
