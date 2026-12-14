"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { authFailureMessage } from "@/lib/supabase/auth-errors";
import { useRouter } from "next/navigation";
import type { MemberRole } from "@/types/database";
import { MEMBER_ROLE_GROUPS, PRODUCTIONHUB_DIRECTORY_URL } from "@/lib/member-roles";
import Logo from "@/components/Logo";
import VisibilityToggles from "@/components/profile/VisibilityToggles";
import { DEFAULT_VISIBILITY, type ProfileVisibility } from "@/lib/profile-visibility";

type MemberKind = "film" | "partner" | "donor" | "sponsor";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [memberKind, setMemberKind] = useState<MemberKind>("film");
  const [role, setRole] = useState<MemberRole | "">("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [agreedLegal, setAgreedLegal] = useState(false);
  const [visibility, setVisibility] = useState<ProfileVisibility>({ ...DEFAULT_VISIBILITY });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const needsCrewRole = memberKind === "film";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (needsCrewRole && !role) {
      setError("Choose a cast or crew role for your film member profile.");
      return;
    }

    if (!agreedLegal) {
      setError("Please agree to the Privacy Policy and Terms and Conditions before you create an account.");
      return;
    }

    if (!isSupabaseConfigured()) {
      setError(authFailureMessage(new Error("not configured"), "sign up"));
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: role || "other",
            demo_reel_url: portfolioUrl.trim() || null,
            accepted_legal: true,
            accepted_legal_at: new Date().toISOString(),
            is_partner: memberKind === "partner",
            is_donor: memberKind === "donor",
            is_sponsor: memberKind === "sponsor",
            ...visibility,
          },
        },
      });
      if (signUpError) throw signUpError;
      if (signUpData.session && signUpData.user) {
        const extras: Record<string, unknown> = { ...visibility };
        const trimmedPortfolio = portfolioUrl.trim();
        if (trimmedPortfolio) extras.demo_reel_url = trimmedPortfolio;
        await supabase.from("profiles").update(extras).eq("id", signUpData.user.id);
      }
      router.push("/");
      router.refresh();
    } catch (err: unknown) {
      setError(authFailureMessage(err, "sign up"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md">
        <Link href="/" className="flex justify-center mb-4" aria-label="Spector Studios home">
          <Logo size={112} alt="" className="h-24 w-24 sm:h-28 sm:w-28" />
        </Link>
        <h1 className="gold-3d-solid text-3xl font-bold mb-2 text-center">Sign up</h1>
        <p className="text-slate-600 text-center mb-8">Create your SpectorStudios account</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-slate-700 mb-1">
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              placeholder="Jane Doe"
            />
          </div>
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-slate-700 mb-1">I am signing up as</legend>
            {(
              [
                ["film", "Film member (crew or cast)"],
                ["partner", "Partner organization"],
                ["donor", "Donor"],
                ["sponsor", "Sponsor"],
              ] as const
            ).map(([value, label]) => (
              <label key={value} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                <input
                  type="radio"
                  name="memberKind"
                  value={value}
                  checked={memberKind === value}
                  onChange={() => {
                    setMemberKind(value);
                    if (value !== "film") setRole("");
                  }}
                  className="border-slate-300 text-gold-600 focus:ring-gold-500"
                />
                {label}
              </label>
            ))}
          </fieldset>
          {needsCrewRole ? (
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-slate-700 mb-1">
                Cast or crew role
              </label>
              <select
                id="role"
                value={role}
                required
                onChange={(e) => setRole(e.target.value as MemberRole)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500 bg-white"
              >
                <option value="">Select a role</option>
                {MEMBER_ROLE_GROUPS.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.options.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <p className="text-xs text-slate-500 mt-1">
                Listed in the member directory under this role.{" "}
                <Link
                  href={PRODUCTIONHUB_DIRECTORY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold-600 hover:text-gold-700"
                >
                  Industry role reference
                </Link>
              </p>
            </div>
          ) : null}
          <div>
            <label htmlFor="portfolioUrl" className="block text-sm font-medium text-slate-700 mb-1">
              Portfolio
            </label>
            <input
              id="portfolioUrl"
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              placeholder="https://"
            />
            <p className="text-xs text-slate-500 mt-1">Link to your portfolio. You can add this later.</p>
          </div>
          <VisibilityToggles value={visibility} onChange={setVisibility} />
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              placeholder="At least 6 characters"
            />
          </div>
          <label className="flex items-start gap-2 cursor-pointer text-sm text-slate-700">
            <input
              type="checkbox"
              checked={agreedLegal}
              onChange={(e) => setAgreedLegal(e.target.checked)}
              className="mt-0.5 border-slate-300 text-gold-600 focus:ring-gold-500"
            />
            <span>
              I agree to the{" "}
              <Link href="/privacy" className="text-gold-700 font-medium hover:underline">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/terms" className="text-gold-700 font-medium hover:underline">
                Terms and Conditions
              </Link>
            </span>
          </label>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-white font-semibold hover:from-gold-600 hover:to-gold-700 disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="mt-6 text-center text-slate-600 text-sm">
          Already have an account?{" "}
          <Link href="/login" className="text-gold-600 hover:text-gold-700 font-medium">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}
