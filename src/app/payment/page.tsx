import Link from "next/link";
import { Check, Building2, Sparkles, Gift } from "lucide-react";
import { isStripeConfigured } from "@/lib/stripe";
import { MEMBERSHIP_PLANS, isPaidMembershipTier, type PaidMembershipTier } from "@/lib/membership-plans";
import MembershipCheckout from "@/components/payment/MembershipCheckout";

export const dynamic = "force-dynamic";

const tiers: {
  key: "free" | PaidMembershipTier;
  name: string;
  subtitle: string;
  icon: typeof Gift;
  accent: string;
  border: string;
  featured?: boolean;
  features: string[];
}[] = [
  {
    key: "free",
    name: "Tier 1: Free",
    subtitle: "Get started",
    icon: Gift,
    accent: "from-cloud-mist to-cloud-deep",
    border: "border-slate-200",
    features: [
      "Browse directory",
      "Watch videos",
      "Blog access",
      "Equipment rentals",
      "Resource page",
    ],
  },
  {
    key: "creator",
    name: MEMBERSHIP_PLANS.creator.pageTitle,
    subtitle: "For working creators",
    icon: Sparkles,
    accent: "from-gold-500 to-gold-600",
    border: "border-gold-200",
    featured: true,
    features: [
      "Training modules",
      "Upload certificates",
      "Points ranking",
      "Profile listing",
      "Log call sheets + verified hours",
      "Access to workshops",
      "Discounts on equipment",
    ],
  },
  {
    key: "industry",
    name: MEMBERSHIP_PLANS.industry.pageTitle,
    subtitle: "For production companies",
    icon: Building2,
    accent: "from-cloud-deep to-cloud-dusk",
    border: "border-slate-300",
    features: [
      "For production companies",
      "Post jobs",
      "Access talent database",
      "Equipment vendor listings",
      "Featured company listing",
    ],
  },
];

export default function PaymentPage() {
  const ready = isStripeConfigured();

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2 text-center">Payment tiers</h1>
        <p className="text-slate-600 text-center max-w-2xl mx-auto mb-12">
          Choose the level that fits how you use SpectorStudios. Paid plans are billed monthly in
          Canadian dollars. Gifts on the donate page are separate from membership.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {tiers.map((tier) => {
            const Icon = tier.icon;
            const paidKey = isPaidMembershipTier(tier.key) ? tier.key : null;
            const paid = paidKey ? MEMBERSHIP_PLANS[paidKey] : null;
            return (
              <div
                key={tier.name}
                className={`relative rounded-2xl border-2 bg-white p-8 shadow-sm flex flex-col ${
                  tier.border
                } ${tier.featured ? "ring-2 ring-gold-400/50 shadow-lg lg:scale-[1.02]" : ""}`}
              >
                {tier.featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gold-500 text-white text-xs font-semibold">
                    Popular
                  </span>
                )}
                <div
                  className={`inline-flex w-12 h-12 rounded-xl bg-gradient-to-br ${tier.accent} items-center justify-center mb-4`}
                >
                  <Icon className="w-6 h-6 text-white" strokeWidth={1.75} />
                </div>
                <h2 className="text-xl font-bold text-cloud-dusk">{tier.name}</h2>
                <p className="text-slate-500 text-sm mb-2">{tier.subtitle}</p>
                {paid ? (
                  <div className="mb-6">
                    <p className="text-2xl font-bold text-cloud-dusk">
                      {paid.monthlyCad} CAD
                      <span className="text-sm font-medium text-slate-500"> per month</span>
                    </p>
                    {paid.priceIsPlaceholder && (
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
                {paidKey ? <MembershipCheckout ready={ready} tier={paidKey} /> : null}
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
          <Link href="/donate" className="text-gold-800 font-medium hover:underline">
            Donate
          </Link>
        </p>
      </div>
    </main>
  );
}
