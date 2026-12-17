"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { authFailureMessage } from "@/lib/supabase/auth-errors";
import { useRouter } from "next/navigation";
import type { MemberRole } from "@/types/database";
import { MEMBER_ROLE_GROUPS, PRODUCTIONHUB_DIRECTORY_URL } from "@/lib/member-roles";
import Logo from "@/components/Logo";
import VisibilityToggles, { ShowOnDirectoryToggle } from "@/components/profile/VisibilityToggles";
import DemographicsFields from "@/components/profile/DemographicsFields";
import DisabilityAccessFields from "@/components/profile/DisabilityAccessFields";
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
import { isMissingColumn } from "@/lib/supabase/missing";
import { updateOmittingMissingColumns } from "@/lib/supabase/update-omitting-missing";
import { applySignupCode, lookupSignupCode, type SignupCodeKind } from "@/lib/signup-codes";
import { rejectIfBlocked } from "@/lib/moderation";
import { optionalHttpUrlError } from "@/lib/optional-http-url";

type MemberKind = "film" | "partner" | "donor" | "sponsor";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [memberKind, setMemberKind] = useState<MemberKind>("film");
  const [signupCode, setSignupCode] = useState("");
  const [codeKind, setCodeKind] = useState<SignupCodeKind | null>(null);
  const [codeHint, setCodeHint] = useState<string | null>(null);
  const [role, setRole] = useState<MemberRole | "">("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [socialUrl, setSocialUrl] = useState("");
  const [agreedLegal, setAgreedLegal] = useState(false);
  const [confirmedOver18, setConfirmedOver18] = useState(false);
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

  const kindOptions = useMemo(() => {
    const options: { value: MemberKind; label: string }[] = [
      { value: "film", label: "Film member (crew or cast)" },
    ];
    if (codeKind === "partner") options.push({ value: "partner", label: "Partner organization" });
    if (codeKind === "donor") options.push({ value: "donor", label: "Donor" });
    options.push({ value: "sponsor", label: "Sponsor" });
    return options;
  }, [codeKind]);

  useEffect(() => {
    const trimmed = signupCode.trim();
    if (!trimmed) {
      setCodeKind(null);
      setCodeHint(null);
      setMemberKind((current) => (current === "donor" || current === "partner" ? "film" : current));
      return;
    }
    if (!isSupabaseConfigured()) return;
    const timer = window.setTimeout(() => {
      void lookupSignupCode(createClient(), trimmed).then((result) => {
        if (result.setupRequired) {
          setCodeKind(null);
          setCodeHint("Donor and Partner codes are setting up. Film member signup still works.");
          setMemberKind((current) => (current === "donor" || current === "partner" ? "film" : current));
          return;
        }
        if (result.kind) {
          setCodeKind(result.kind);
          setCodeHint(result.kind === "donor" ? "Donor code accepted." : "Partner code accepted.");
          setMemberKind(result.kind);
          setRole("");
          return;
        }
        setCodeKind(null);
        setCodeHint("That code is not valid.");
        setMemberKind((current) => (current === "donor" || current === "partner" ? "film" : current));
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [signupCode]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError("Enter your full name.");
      return;
    }
    if (!memberKind) {
      setError("Choose whether you are signing up as a film member, partner, donor, or sponsor.");
      return;
    }
    if ((memberKind === "donor" || memberKind === "partner") && codeKind !== memberKind) {
      setError("Enter a valid Donor or Partner code to use that option.");
      return;
    }
    if (needsCrewRole && !role) {
      setError("Choose a cast or crew role for your film member profile.");
      return;
    }
    const portfolioError = optionalHttpUrlError(portfolioUrl, "portfolio");
    if (portfolioError) {
      setError(portfolioError);
      return;
    }
    const socialError = optionalHttpUrlError(socialUrl, "social");
    if (socialError) {
      setError(socialError);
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
    const blocked = rejectIfBlocked(
      fullName,
      demographics.ethnicity_other,
      demographics.gender_other,
      disabilityAccess.disability_other,
      disabilityAccess.accessibility_other
    );
    if (blocked) {
      setError(blocked);
      return;
    }
    if (!email.trim()) {
      setError("Enter your email.");
      return;
    }
    if (password.length < 6) {
      setError("Choose a password with at least 6 characters.");
      return;
    }
    if (!agreedLegal) {
      setError("Agree to the Privacy Policy and Terms and Conditions before you create an account.");
      return;
    }
    if (!confirmedOver18) {
      setError("Confirm you are 18 or older before you create an account.");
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
      const trimmedName = fullName.trim();
      const trimmedPortfolio = portfolioUrl.trim() || null;
      const trimmedSocial = socialUrl.trim() || null;
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: trimmedName,
            role: role || "other",
            demo_reel_url: trimmedPortfolio,
            social_url: trimmedSocial,
            accepted_legal: true,
            accepted_legal_at: new Date().toISOString(),
            confirmed_over_18: true,
            signup_code: signupCode.trim() || null,
            is_partner: false,
            is_donor: false,
            is_sponsor: memberKind === "sponsor",
            ...visibility,
            ...demoPayload,
            ...accessPayload,
          },
        },
      });
      if (signUpError) throw signUpError;
      if (signUpData.session && signUpData.user) {
        if (signupCode.trim()) await applySignupCode(supabase, signupCode);
        const extras: Record<string, unknown> = {
          ...visibility,
          ...demoPayload,
          ...accessPayload,
          accepted_legal_at: new Date().toISOString(),
          demo_reel_url: trimmedPortfolio,
          social_url: trimmedSocial,
        };
        const extrasSave = await updateOmittingMissingColumns(
          supabase,
          "profiles",
          signUpData.user.id,
          extras
        );
        if (extrasSave.error && !isMissingColumn(extrasSave.error)) {
          console.warn("[signup] profile extras", extrasSave.error.message);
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
    return (
      <main className="pt-32 pb-16 px-4 min-h-screen flex items-center justify-center">
        <div className="w-full max-w-md surface-card p-6 sm:p-8 text-center">
          <h1 className="gold-3d-solid text-3xl font-bold mb-4">Check your email</h1>
          <p className="text-slate-600 leading-relaxed">
            Confirm your address, then log in. After an admin approves your account, you have full
            member access.
          </p>
          <Link
            href="/login"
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
        <p className="text-slate-600 text-center mb-2">Create your Spector Studios account</p>
        <p className="text-sm text-slate-500 text-center mb-8">
          Every field is required except the Donor or Partner code, portfolio, and social link.
          Prefer not to answer still counts, and Other counts once you add the short description. Use
          Show on directory to choose what appears publicly. After an admin approves your account,
          you have full member access. Paid membership plans are paused.
        </p>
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
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              placeholder="Jane Doe"
            />
            <ShowOnDirectoryToggle
              checked={visibility.show_name}
              onChange={(show_name) => setVisibility({ ...visibility, show_name })}
            />
          </div>
          <div>
            <label htmlFor="signupCode" className="block text-sm font-medium text-slate-700 mb-1">
              Donor or Partner code
            </label>
            <input
              id="signupCode"
              type="text"
              value={signupCode}
              onChange={(e) => setSignupCode(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              placeholder="Optional"
            />
            <p className="text-xs text-slate-500 mt-1">
              Donor and Partner options appear only after you enter a valid code from Spector Studios.
            </p>
            {codeHint && (
              <p className={`text-xs mt-1 ${codeKind ? "text-gold-800" : "text-slate-600"}`}>{codeHint}</p>
            )}
          </div>
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-slate-700 mb-1">I am signing up as</legend>
            {kindOptions.map((option) => (
              <label key={option.value} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                <input
                  type="radio"
                  name="memberKind"
                  value={option.value}
                  checked={memberKind === option.value}
                  required
                  onChange={() => {
                    setMemberKind(option.value);
                    if (option.value !== "film") setRole("");
                  }}
                  className="border-slate-300 text-gold-600 focus:ring-gold-500"
                />
                {option.label}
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
              <ShowOnDirectoryToggle
                checked={visibility.show_role}
                onChange={(show_role) => setVisibility({ ...visibility, show_role })}
              />
              <p className="text-xs text-slate-500 mt-1">
                Listed in the member directory under this role if you turn Show on directory on.{" "}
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
              Portfolio (optional)
            </label>
            <input
              id="portfolioUrl"
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              placeholder="https://"
            />
            <ShowOnDirectoryToggle
              checked={visibility.show_portfolio}
              onChange={(show_portfolio) => setVisibility({ ...visibility, show_portfolio })}
            />
            <p className="text-xs text-slate-500 mt-1">
              Optional. If you add a link, use a full URL, including https://.
            </p>
          </div>
          <div>
            <label htmlFor="socialUrl" className="block text-sm font-medium text-slate-700 mb-1">
              Social link (optional)
            </label>
            <input
              id="socialUrl"
              type="url"
              value={socialUrl}
              onChange={(e) => setSocialUrl(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              placeholder="https://"
            />
            <ShowOnDirectoryToggle
              checked={visibility.show_social}
              onChange={(show_social) => setVisibility({ ...visibility, show_social })}
            />
            <p className="text-xs text-slate-500 mt-1">Optional. IMDb, Instagram, LinkedIn, or similar.</p>
          </div>
          <DemographicsFields value={demographics} onChange={setDemographics} required />
          <DisabilityAccessFields value={disabilityAccess} onChange={setDisabilityAccess} required />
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
            <ShowOnDirectoryToggle
              checked={visibility.show_email}
              onChange={(show_email) => setVisibility({ ...visibility, show_email })}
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
              required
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
          <label className="flex items-start gap-2 cursor-pointer text-sm text-slate-700">
            <input
              type="checkbox"
              checked={confirmedOver18}
              onChange={(e) => setConfirmedOver18(e.target.checked)}
              required
              className="mt-0.5 border-slate-300 text-gold-600 focus:ring-gold-500"
            />
            <span>I confirm I am 18 or older</span>
          </label>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading || !agreedLegal || !confirmedOver18}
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
