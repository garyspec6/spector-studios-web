import { Clock, Package } from "lucide-react";

export default function AccessibilityPackages() {
  return (
    <section className="surface-card p-6 sm:p-8 mb-10" aria-labelledby="access-packages-heading">
      <div className="flex items-start gap-3">
        <Package className="w-6 h-6 text-gold-600 shrink-0 mt-0.5" aria-hidden />
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <h2 id="access-packages-heading" className="text-xl sm:text-2xl font-semibold text-cloud-dusk">
              Accessibility equipment packages
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-gold-200 bg-gold-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-gold-800">
              <Clock className="w-3.5 h-3.5" aria-hidden />
              Coming soon
            </span>
          </div>
          <p className="text-slate-600 text-sm max-w-3xl">
            Accessibility kits are coming soon. Kit lists, prices, and ordering are not available yet.
          </p>
        </div>
      </div>
    </section>
  );
}
