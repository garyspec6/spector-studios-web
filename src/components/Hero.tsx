import Link from "next/link";
import { CalendarDays } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative min-h-[88vh] flex flex-col overflow-hidden pt-28 md:pt-32 pb-12 px-4">
      <div className="relative z-10 max-w-4xl mx-auto text-center pt-8 sm:pt-10">
        <p className="text-hero-muted text-sm font-semibold tracking-[0.2em] uppercase mb-4">
          Welcome
        </p>
        <h1 className="gold-3d-solid text-3xl sm:text-4xl md:text-5xl mb-6 leading-tight">
          Training • Certification • Career Development
        </h1>
        <p className="text-hero text-lg sm:text-xl max-w-2xl mx-auto font-medium leading-relaxed">
          The film industry platform for creators. Build your profile, earn certifications, and
          connect with opportunities.
        </p>
        <p className="text-hero-muted text-base sm:text-lg max-w-xl mx-auto mt-5 italic font-light">
          &ldquo;Creation through collaboration, where no artist stands alone.&rdquo;
        </p>
      </div>

      <div className="relative z-10 w-full max-w-5xl mx-auto mt-12 sm:mt-16 flex-1 flex flex-col justify-end gap-6">
        <div className="grid lg:grid-cols-5 gap-4 lg:gap-6 items-stretch">
          <div className="lg:col-span-3 surface-card p-6 sm:p-8 shadow-lg shadow-cloud-dusk/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-1 h-8 rounded-full bg-gradient-to-b from-gold-300 to-gold-600" />
              <h2 className="text-cloud-dusk font-semibold text-lg tracking-wide uppercase">
                Featured creators
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: "Camera & lensing", name: "Spotlight opening soon" },
                { label: "Production design", name: "Spotlight opening soon" },
                { label: "Sound department", name: "Spotlight opening soon" },
              ].map((slot) => (
                <div
                  key={slot.label}
                  className="rounded-xl p-4 border border-slate-200/90 bg-white/70 hover:bg-white transition-colors"
                >
                  <div className="aspect-video rounded-lg bg-slate-200/60 flex items-center justify-center mb-3 border border-slate-200/60">
                    <span className="text-slate-500 text-sm font-medium">Reel / still</span>
                  </div>
                  <p className="text-xs font-medium text-gold-800 uppercase tracking-wide">
                    {slot.label}
                  </p>
                  <p className="text-cloud-dusk font-medium text-sm mt-1">{slot.name}</p>
                </div>
              ))}
            </div>
            <p className="text-slate-500 text-sm mt-5 text-center">
              Certified members and workshop alumni will be featured here as we roll out directory
              spotlights.
            </p>
          </div>

          <aside className="lg:col-span-2 surface-card p-6 sm:p-7 shadow-lg shadow-cloud-dusk/10 flex flex-col border-gold-200/70 bg-gradient-to-br from-gold-50/50 to-white/95">
            <div className="flex items-center gap-2 text-gold-800 mb-3">
              <CalendarDays className="w-5 h-5 shrink-0" />
              <h2 className="font-semibold text-cloud-dusk text-lg">Upcoming workshop</h2>
            </div>
            <p className="text-cloud-dusk font-medium text-lg leading-snug">
              Next session: details posting soon
            </p>
            <p className="text-slate-600 text-sm mt-3 flex-1">
              Full calendar and registration on the Workshops page.
            </p>
            <Link
              href="/workshops"
              className="mt-5 inline-flex justify-center items-center rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold py-3 px-4 hover:from-gold-400 hover:to-gold-500 transition-colors shadow-md shadow-gold-900/20"
            >
              View workshops
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
