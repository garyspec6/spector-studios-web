"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { parseMembershipTier, type MembershipTier } from "@/lib/membership";
import { isMissingColumn } from "@/lib/supabase/missing";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  membershipTier: MembershipTier;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAdmin: false,
  membershipTier: "free",
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [membershipTier, setMembershipTier] = useState<MembershipTier>("free");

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
            .select("is_admin, membership_tier")
            .eq("id", u.id)
            .maybeSingle();
          if (error && isMissingColumn(error)) {
            const fallback = await supabase.from("profiles").select("is_admin").eq("id", u.id).maybeSingle();
            if (!cancelled) {
              setIsAdmin(!!fallback.data?.is_admin);
              setMembershipTier("free");
            }
          } else if (!cancelled) {
            setIsAdmin(!!data?.is_admin);
            setMembershipTier(parseMembershipTier(data?.membership_tier));
          }
        } else {
          setIsAdmin(false);
          setMembershipTier("free");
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
    <AuthContext.Provider value={{ user, loading, isAdmin, membershipTier }}>{children}</AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
