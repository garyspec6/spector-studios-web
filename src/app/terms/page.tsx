import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms and Conditions | Spector Studios",
  description:
    "Membership, conduct, equipment rentals, payments, and governing law for the Spector Studios platform.",
};

export default function TermsPage() {
  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <article className="max-w-3xl mx-auto surface-card p-8 sm:p-10 text-slate-600 leading-relaxed space-y-4">
        <h1 className="gold-3d-solid text-3xl font-bold text-cloud-dusk mb-2">
          Terms and Conditions
        </h1>
        <p className="text-slate-500 text-sm mb-6">Last updated: December 2026</p>

        <p>
          These terms govern your use of the Spector Studios website and related services, including
          training, the member directory, workshops, call sheets, community posts, equipment listings,
          donations, and payments. By creating an account or using the site, you agree to these terms
          and to our{" "}
          <Link href="/privacy" className="text-gold-700 font-medium hover:underline">
            Privacy Policy
          </Link>
          .
        </p>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">Membership</h2>
        <p>
          You must be 18 or older to create an account. You must provide accurate information when
          you sign up. Some features, such as the public
          directory, require admin approval. Paid plans (Creator Membership or Industry / Company)
          may unlock extra tools such as the hours tracker. We may change plan features. You are
          responsible for keeping your login details private.
        </p>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">User content and conduct</h2>
        <p>
          You keep ownership of content you post (profiles, community messages, listings, uploads).
          You grant Spector Studios a licence to display that content on the platform so the site
          can function. Do not post unlawful, harassing, or infringing material. Do not impersonate
          others. We may hide, hold, or remove content and may suspend accounts that break these
          rules.
        </p>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">Equipment rental</h2>
        <p>
          Members may list their own gear for rent. Spector Studios is a listing venue only. We are
          not a party to any rental between members. Spector Studios is not liable for any damage,
          loss, or theft of equipment, or for any dispute, injury, or cost that arises from a
          rental. Members are responsible for their own insurance, agreements, and safety. Listings
          may stay hidden until an admin approves them.
        </p>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">Payments and donations</h2>
        <p>
          Fees for membership, workshops, or other paid features, when offered, are processed by our
          payment provider. Donations on this site support Spector Studios programs. Unless a
          specific offer says otherwise, donations are voluntary gifts and are not payment for goods
          or services. Refunds, if any, follow the rules stated at checkout or in a written
          confirmation we send you.
        </p>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">Termination</h2>
        <p>
          You may stop using the site at any time. We may suspend or close an account if you break
          these terms, if required by law, or if we discontinue a feature. After closure, some
          records may be kept where the law or our{" "}
          <Link href="/privacy" className="text-gold-700 font-medium hover:underline">
            Privacy Policy
          </Link>{" "}
          requires it.
        </p>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">Governing law</h2>
        <p>
          These terms are governed by the laws of the Province of Ontario and the federal laws of
          Canada that apply in Ontario. Courts in Ontario have exclusive jurisdiction, except where
          applicable law says you may bring a claim in your own province or territory.
        </p>

        <h2 className="text-cloud-dusk text-xl font-semibold mt-8 mb-2">Contact</h2>
        <p>
          Questions about these terms: use the{" "}
          <Link href="/contact" className="text-gold-700 font-medium hover:underline">
            Contact us
          </Link>{" "}
          form. That is the public way to reach Spector Studios.
        </p>
      </article>
    </main>
  );
}
