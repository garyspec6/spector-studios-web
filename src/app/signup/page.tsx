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
import DemographicsFields from "@/components/profile/DemographicsFields";
import DisabilityAccessFields from "@/components/profile/DisabilityAccessFields";
import TierPicker from "@/components/membership/TierPicker";
import { DEFAULT_VISIBILITY, type ProfileVisibility } from "@/lib/profile-visibility";
import {
  DEFAULT_DEMOGRAPHICS,
  demographicsPayload,
  validateDemographics,
  type DemographicsAnswers,
} from "@/lib/demographics";
import {
  DEFAULT_DISABILITY_ACCESS,
  disabilityAccessPayload,
  validateDisabilityAccess,
  type DisabilityAccessAnswers,
} from "@/lib/disability-access";
import {
  isPaidMembershipTier,
  parseMembershipTier,
  paymentPath,
  type MembershipTier,
} from "@/lib/membership-plans";
import { startMembershipCheckout } from "@/lib/membership-checkout";
import { isMissingColumn } from "@/lib/supabase/missing";

type MemberKind = "film" | "partner" | "donor" | "sponsor";

function initialTier(): MembershipTier {
  if (typeof window === "undefined") return "free";
  return parseMembershipTier(new URLSearchParams(window.location.search).get("tier"));
}

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [memberKind, setMemberKind] = useState<MemberKind>("film");
  const [role, setRole] = useState<MemberRole | "">("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [chosenTier, setChosenTier] = useState<MembershipTier>(initialTier);
  const [agreedLegal, setAgreedLegal] = useState(false);
  const [visibility, setVisibility] = useState<ProfileVisibility>({ ...DEFAULT_VISIBILITY });
  const [demographics, setDemographics] = useState<DemographicsAnswers>({ ...DEFAULT_DEMOGRAPHICS });
  const [disabilityAccess, setDisabilityAccess] = useState<DisabilityAccessAnswers>({
    ...DEFAULT_DISABILITY_ACCESS,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);
  const router = useRouter();

  const needsCrewRole = memberKind === "film";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (needsCrewRole && !role) {
      setError("Choose a cast or crew role for your film member profile.");
      return;
    }

    const demoError = validateDemographics(demographics);
    if (demoError) {
      setError(demoError);
      return;
    }
    const accessError = validateDisabilityAccess(disabilityAccess);
    if (accessError) {
      setError(accessError);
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
      const demoPayload = demographicsPayload(demographics);
      const accessPayload = disabilityAccessPayload(disabilityAccess);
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
            intended_membership_tier: chosenTier,
            ...visibility,
            ...demoPayload,
            ...accessPayload,
          },
        },
      });
      if (signUpError) throw signUpError;
      if (signUpData.session && signUpData.user) {
        const extras: Record<string, unknown> = {
          ...visibility,
          ...demoPayload,
          ...accessPayload,
          accepted_legal_at: new Date().toISOString(),
        };
        const trimmedPortfolio = portfolioUrl.trim();
        if (trimmedPortfolio) extras.demo_reel_url = trimmedPortfolio;
        const { error: updateError } = await supabase.from("profiles").update(extras).eq("id", signUpData.user.id);
        if (updateError && !isMissingColumn(updateError)) {
          console.warn("[signup] profile extras", updateError.message);
        }
        if (isPaidMembershipTier(chosenTier)) {
          const checkout = await startMembershipCheckout(chosenTier);
          if (checkout.ok) {
            window.location.href = checkout.url;
            return;
          }
          router.push(paymentPath(chosenTier));
          router.refresh();
          return;
        }
        router.push("/");
        router.refresh();
        return;
      }
      setCheckEmail(true);
    } catch (err: unknown) {
      setError(authFailureMessage(err, "sign up"));
    } finally {
      setLoading(false);
    }
  }

  if (checkEmail) {
    const next = isPaidMembershipTier(chosenTier)
      ? `/login?next=${encodeURIComponent(paymentPath(chosenTier))}`
      : "/login";
    return (
      <main className="pt-32 pb-16 px-4 min-h-screen flex items-center justify-center">
        <div className="w-full max-w-md surface-card p-6 sm:p-8 text-center">
          <h1 className="gold-3d-solid text-3xl font-bold mb-4">Check your email</h1>
          <p className="text-slate-600 leading-relaxed">
            Confirm your address, then log in. If you chose a paid plan, we will send you to payment
            after you sign in.
          </p>
          <Link
            href={next}
            className="mt-6 inline-flex px-5 py-2.5 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold"
          >
            Log in
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen flex items-center justify-center">
      <div className="w-full max-w-xl">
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
                Cast or Crew Role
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
          <TierPicker value={chosenTier} onChange={setChosenTier} />
          <DemographicsFields value={demographics} onChange={setDemographics} />
          <DisabilityAccessFields value={disabilityAccess} onChange={setDisabilityAccess} />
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
              <Link href="/terms" className="text-gold-800 font-medium hover:underline">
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
            {loading
              ? "Creating account..."
              : isPaidMembershipTier(chosenTier)
                ? "Create account and continue to payment"
                : "Create account"}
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
