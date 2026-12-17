import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Spector Studios",
  description:
    "How Spector Studios collects, uses, and protects information. This site is for adults 18 and over.",
};

export default function PrivacyPage() {
  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <article className="max-w-3xl mx-auto surface-card p-8 sm:p-10 text-slate-600 leading-relaxed space-y-4">
        <h1 className="gold-3d-solid text-3xl font-bold text-cloud-dusk mb-2">Privacy policy</h1>
        <p className="text-slate-500 text-sm mb-6">Last updated: December 2026</p>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">Who we are</h2>
        <p>
          Spector Studios (&ldquo;we,&rdquo; &ldquo;us&rdquo;) operates this platform for film and
          television creators: training, certifications, a creator directory, workshops, and related
          services. This policy describes how we handle personal information in line with those
          features.
        </p>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">Information we collect</h2>
        <ul className="list-disc list-inside space-y-2">
          <li>
            <strong>Account and profile:</strong> name, email, role, bio, optional portfolio, location,
            phone, and similar fields you add to your profile.
          </li>
          <li>
            <strong>Training and eligibility:</strong> module completions, points, certifications,
            and workshop or course participation we record to run programs you join.
          </li>
          <li>
            <strong>Verified hours:</strong> production-related submissions and documents you upload
            for admin review.
          </li>
          <li>
            <strong>Contact form:</strong> email address and a short message (up to 150 characters)
            sent through &ldquo;Contact us&rdquo; and read by Spector Studios.
          </li>
          <li>
            <strong>Workshop announcements:</strong> an email you give us only if you opt in to hear
            when new workshops are announced. This is off unless you check the box and submit.
          </li>
          <li>
            <strong>Impact reporting:</strong> age band, ethnicity or background, gender, whether you
            have lived in Canada under 5 years, and whether you run a small business or freelance
            work. Prefer not to specify is a valid answer. We use these answers in anonymous totals
            for program reporting (for example funder metrics). They stay off your public profile
            unless you turn on Show on my profile for that field. Hidden answers are not shown to
            other members.
          </li>
          <li>
            <strong>Disability and accessibility:</strong> whether you identify as a person with a
            disability, what kind, and accessibility needs for training or production. Prefer not to
            answer is a valid answer. These stay off your public profile unless you turn on Show on
            my profile for that section. Hidden answers are not shown to other members. Admins can
            see them to plan access.
          </li>
          <li>
            <strong>Payments (when enabled):</strong> billing details processed by our payment
            provider; we do not store full card numbers on our servers.
          </li>
          <li>
            <strong>Technical data:</strong> cookies and similar technologies used to keep you
            signed in and secure sessions (e.g. Supabase auth cookies).
          </li>
        </ul>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">How we use information</h2>
        <ul className="list-disc list-inside space-y-2">
          <li>Provide training, points, certifications, and workshop or course access.</li>
          <li>
            Operate the creator directory after profiles are approved; show approved information to
            other members or the public as designed. Demographic answers are only shown if you
            chose Show on my profile for that field.
          </li>
          <li>
            Send operational messages (e.g. account, enrollment, or contract-related notices). Course
            agreements may be delivered automatically when you sign up for paid or gated programs,
            where that feature is enabled.
          </li>
          <li>Respond to contact submissions and support requests.</li>
          <li>
            Email workshop announcements only if you opted in for that list.
          </li>
          <li>Meet legal obligations and protect the security of the platform.</li>
        </ul>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">Sharing</h2>
        <p>
          We use trusted service providers (for example authentication, hosting, email, e-signing, or
          payments) to run the site. They process data only as instructed. We do not sell your personal
          information.
        </p>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">Retention</h2>
        <p>
          We keep account and program records as long as your account is active and as needed for
          legal, tax, or dispute resolution. Contact messages may be retained for a limited period for
          follow-up unless you ask us to delete them sooner and we have no overriding obligation to
          keep them.
        </p>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">Your choices</h2>
        <p>
          You may update many profile fields in your account settings. For access, correction, or
          deletion requests where applicable law applies, use the{" "}
          <Link href="/contact" className="text-gold-700 font-medium hover:underline">
            Contact us
          </Link>{" "}
          form.
        </p>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">Children</h2>
        <p>
          Spector Studios is for adults 18 and over. It is not for children under 18. You must
          confirm you are 18 or older when you create an account. We do not knowingly collect
          personal information from anyone under 18. If you believe a child has used this site, use
          the{" "}
          <Link href="/contact" className="text-gold-700 font-medium hover:underline">
            Contact us
          </Link>{" "}
          form.
        </p>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">Changes</h2>
        <p>
          We may update this policy when features change (for example contracts, payments, or new
          workshops). The &ldquo;Last updated&rdquo; date will change; continued use after updates
          constitutes acceptance unless otherwise required by law.
        </p>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">Contact</h2>
        <p>
          Questions about privacy: use the{" "}
          <Link href="/contact" className="text-gold-700 font-medium hover:underline">
            Contact us
          </Link>{" "}
          form. That is the public way to reach Spector Studios.
        </p>
      </article>
    </main>
  );
}
