"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { isAccountBlocked, isRestrictedMemberPath } from "@/lib/account-status";

export default function AccountAccessGate({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin, accountStatus } = useAuth();
  const pathname = usePathname() || "/";
  const router = useRouter();
  const blocked = Boolean(user && isAccountBlocked(accountStatus, isAdmin));

  useEffect(() => {
    if (loading || !blocked) return;
    if (pathname === "/account-status" || pathname === "/login") return;
    if (isRestrictedMemberPath(pathname)) {
      router.replace("/account-status");
    }
  }, [blocked, loading, pathname, router]);

  return <>{children}</>;
}
