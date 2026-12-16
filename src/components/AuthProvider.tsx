"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import {
  effectiveMembershipTier,
  OPEN_HIGHEST_TIER_FALLBACK,
  parseMembershipTier,
  type MembershipTier,
} from "@/lib/membership";
import { parseAccountStatus, type AccountStatus } from "@/lib/account-status";
import { isMissingColumn, isSetupGap } from "@/lib/supabase/missing";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  membershipTier: MembershipTier;
  storedMembershipTier: MembershipTier;
  openHighestTier: boolean;
  accountStatus: AccountStatus;
  accountStatusReason: string | null;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAdmin: false,
  membershipTier: "free",
  storedMembershipTier: "free",
  openHighestTier: OPEN_HIGHEST_TIER_FALLBACK,
  accountStatus: "pending",
  accountStatusReason: null,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [membershipTier, setMembershipTier] = useState<MembershipTier>("free");
  const [storedMembershipTier, setStoredMembershipTier] = useState<MembershipTier>("free");
  const [openHighestTier, setOpenHighestTier] = useState(OPEN_HIGHEST_TIER_FALLBACK);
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
        const flagRes = await supabase.rpc("open_highest_tier");
        let openTier = OPEN_HIGHEST_TIER_FALLBACK;
        if (!flagRes.error) openTier = flagRes.data === true;
        else if (!isSetupGap(flagRes.error)) openTier = OPEN_HIGHEST_TIER_FALLBACK;
        if (!cancelled) setOpenHighestTier(openTier);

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
              const admin = !!fallback.data?.is_admin;
              const status = parseAccountStatus(null, !!fallback.data?.is_approved);
              setIsAdmin(admin);
              setStoredMembershipTier("free");
              setMembershipTier(
                effectiveMembershipTier({
                  stored: "free",
                  isAdmin: admin,
                  approved: status === "approved",
                  openHighestTier: openTier,
                })
              );
              setAccountStatus(status);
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
            const admin = !!row?.is_admin;
            const stored = parseMembershipTier(row?.membership_tier);
            const status = parseAccountStatus(row?.account_status, !!row?.is_approved);
            setIsAdmin(admin);
            setStoredMembershipTier(stored);
            setMembershipTier(
              effectiveMembershipTier({
                stored,
                isAdmin: admin,
                approved: status === "approved",
                openHighestTier: openTier,
              })
            );
            setAccountStatus(status);
            setAccountStatusReason(row?.account_status_reason || null);
          }
        } else {
          setIsAdmin(false);
          setStoredMembershipTier("free");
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
      value={{
        user,
        loading,
        isAdmin,
        membershipTier,
        storedMembershipTier,
        openHighestTier,
        accountStatus,
        accountStatusReason,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
