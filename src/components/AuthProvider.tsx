"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { parseMembershipTier, type MembershipTier } from "@/lib/membership";
import { parseAccountStatus, type AccountStatus } from "@/lib/account-status";
import { isMissingColumn } from "@/lib/supabase/missing";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  membershipTier: MembershipTier;
  accountStatus: AccountStatus;
  accountStatusReason: string | null;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAdmin: false,
  membershipTier: "free",
  accountStatus: "pending",
  accountStatusReason: null,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [membershipTier, setMembershipTier] = useState<MembershipTier>("free");
  const [accountStatus, setAccountStatus] = useState<AccountStatus>("pending");
  const [accountStatusReason, setAccountStatusReason] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let subscription: { unsubscribe: () => void } | undefined;

    const run = async () => {
      let supabase: SupabaseClient;
      try {
        supabase = createClient();
      } catch (e) {
        console.error("[AuthProvider] Supabase env/client failed:", e);
        setLoading(false);
        return;
      }

      async function syncFromUser(u: User | null) {
        if (cancelled) return;
        setUser(u);
        if (u) {
          const { data, error } = await supabase
            .from("profiles")
            .select("is_admin, membership_tier, account_status, account_status_reason, is_approved")
            .eq("id", u.id)
            .maybeSingle();
          if (error && isMissingColumn(error)) {
            const fallback = await supabase
              .from("profiles")
              .select("is_admin, is_approved")
              .eq("id", u.id)
              .maybeSingle();
            if (!cancelled) {
              setIsAdmin(!!fallback.data?.is_admin);
              setMembershipTier("free");
              setAccountStatus(parseAccountStatus(null, !!fallback.data?.is_approved));
              setAccountStatusReason(null);
            }
          } else if (!cancelled) {
            const row = data as {
              is_admin?: boolean;
              membership_tier?: string | null;
              account_status?: string | null;
              account_status_reason?: string | null;
              is_approved?: boolean;
            } | null;
            setIsAdmin(!!row?.is_admin);
            setMembershipTier(parseMembershipTier(row?.membership_tier));
            setAccountStatus(parseAccountStatus(row?.account_status, !!row?.is_approved));
            setAccountStatusReason(row?.account_status_reason || null);
          }
        } else {
          setIsAdmin(false);
          setMembershipTier("free");
          setAccountStatus("pending");
          setAccountStatusReason(null);
        }
        setLoading(false);
      }

      const {
        data: { subscription: sub },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        void syncFromUser(session?.user ?? null);
      });
      subscription = sub;

      const {
        data: { user: initialUser },
      } = await supabase.auth.getUser();
      await syncFromUser(initialUser);
    };

    void run();

    return () => {
      cancelled = true;
      subscription?.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, isAdmin, membershipTier, accountStatus, accountStatusReason }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
