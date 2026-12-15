export type AccountStatus = "pending" | "approved" | "rejected" | "suspended";

export function parseAccountStatus(
  status: unknown,
  isApproved?: boolean | null
): AccountStatus {
  if (status === "pending" || status === "approved" || status === "rejected" || status === "suspended") {
    return status;
  }
  return isApproved ? "approved" : "pending";
}

export function accountStatusLabel(status: AccountStatus): string {
  if (status === "approved") return "Approved";
  if (status === "rejected") return "Not approved";
  if (status === "suspended") return "Removed";
  return "Pending";
}

export function isAccountBlocked(status: AccountStatus, isAdmin = false): boolean {
  if (isAdmin) return false;
  return status === "rejected" || status === "suspended";
}

export function canUseMemberAreas(status: AccountStatus, isAdmin = false): boolean {
  if (isAdmin) return true;
  return status === "pending" || status === "approved";
}

export function isRestrictedMemberPath(pathname: string): boolean {
  const prefixes = [
    "/profile",
    "/hours",
    "/community",
    "/funding/saved",
    "/admin",
    "/contracts",
    "/payment",
    "/signup",
  ];
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
