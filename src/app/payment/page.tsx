import Link from "next/link";
import { Check, Building2, Sparkles, Gift } from "lucide-react";
import { isStripeConfigured } from "@/lib/stripe";
import {
  PUBLIC_MEMBERSHIP_PLANS,
  TIER_DETAILS,
  TIER_ORDER,
  isPaidMembershipTier,
  paidTierFromUnknown,
  signupPath,
  type MembershipTier,
} from "@/lib/membership-plans";
import MembershipCheckout from "@/components/payment/MembershipCheckout";

export const dynamic = "force-dynamic";

const ICONS = {
  free: Gift,
  creator: Sparkles,
  industry: Building2,
} as const;

const STYLES: Record<MembershipTier, { accent: string; border: string }> = {
  free: { accent: "from-cloud-mist to-cloud-deep", border: "border-slate-200" },
  creator: { accent: "from-gold-500 to-gold-600", border: "border-gold-200" },
  industry: { accent: "from-cloud-deep to-cloud-dusk", border: "border-slate-300" },
};

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>;
}) {
  const ready = isStripeConfigured();
  const params = await searchParams;
  const highlight = paidTierFromUnknown(params.tier);

  if (!PUBLIC_MEMBERSHIP_PLANS) {
    return (
      <main className="pt-32 pb-16 px-4 min-h-screen">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="gold-3d-solid text-3xl font-bold mb-2">Membership</h1>
          <p className="text-slate-600 leading-relaxed">
            Paid membership plans are paused. Approved members have full access for now. Plans will
            return later.
          </p>
          <p className="text-sm mt-8">
            <Link href="/hours" className="text-gold-800 font-medium hover:underline">
              Call sheets & hours
            </Link>
            {" · "}
            <Link href="/jobs" className="text-gold-800 font-medium hover:underline">
              Jobs
            </Link>
            {" · "}
            <Link href="/donate" className="text-gold-800 font-medium hover:underline">
              Donate
            </Link>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2 text-center">Payment Tiers</h1>
        <p className="text-slate-600 text-center max-w-2xl mx-auto mb-12">
          Choose the level that fits how you use SpectorStudios. Paid plans are billed monthly in
          Canadian dollars. Gifts on the donate page are separate from membership.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {TIER_ORDER.map((key) => {
            const tier = TIER_DETAILS[key];
            const Icon = ICONS[key];
            const style = STYLES[key];
            const paidKey = isPaidMembershipTier(key) ? key : null;
            const selected = highlight === key || (!highlight && tier.featured);
            return (
              <div
                key={key}
                className={`relative rounded-2xl border-2 bg-white p-8 shadow-sm flex flex-col ${style.border} ${
                  selected ? "ring-2 ring-gold-400/50 shadow-lg lg:scale-[1.02]" : ""
                }`}
              >
                {tier.featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gold-500 text-white text-xs font-semibold">
                    Popular
                  </span>
                )}
                <div
                  className={`inline-flex w-12 h-12 rounded-xl bg-gradient-to-br ${style.accent} items-center justify-center mb-4`}
                >
                  <Icon className="w-6 h-6 text-white" strokeWidth={1.75} />
                </div>
                <h2 className="text-xl font-bold text-cloud-dusk">{tier.pageTitle}</h2>
                <p className="text-slate-500 text-sm mb-2">{tier.subtitle}</p>
                {tier.monthlyCad > 0 ? (
                  <div className="mb-6">
                    <p className="text-2xl font-bold text-cloud-dusk">
                      {tier.monthlyCad} CAD
                      <span className="text-sm font-medium text-slate-500"> per month</span>
                    </p>
                    {tier.priceIsPlaceholder && (
                      <p className="text-xs text-slate-500 mt-1">
                        Placeholder price. Confirm this amount before you take live payments.
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-2xl font-bold text-cloud-dusk mb-6">Free</p>
                )}
                <ul className="space-y-3 flex-1">
                  {tier.features.map((f) => (
                    <li key={f} className="flex gap-3 text-slate-700 text-sm">
                      <Check className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                {paidKey ? (
                  <MembershipCheckout ready={ready} tier={paidKey} />
                ) : (
                  <Link
                    href={signupPath("free")}
                    className="mt-6 inline-flex justify-center w-full py-3 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-50"
                  >
                    Sign up free
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-center text-slate-600 text-sm mt-12 max-w-2xl mx-auto leading-relaxed">
          Creator Membership unlocks the hours tracker (call sheets and verified hours). Industry /
          Company includes it as well. An admin can still set a plan by hand if needed.
        </p>
        <p className="text-center text-sm mt-4">
          <Link href="/hours" className="text-gold-800 font-medium hover:underline">
            Call sheets & hours
          </Link>
          {" · "}
          <Link href="/jobs" className="text-gold-800 font-medium hover:underline">
            Jobs
          </Link>
          {" · "}
          <Link href="/donate" className="text-gold-800 font-medium hover:underline">
            Donate
          </Link>
        </p>
      </div>
    </main>
  );
}
