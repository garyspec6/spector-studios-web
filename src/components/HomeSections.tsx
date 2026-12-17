import Link from "next/link";
import { CalendarDays, FileUp, Sparkles, Star, Trophy, Users } from "lucide-react";

/* Language aligned with https://rileyspectorr.wixsite.com/spectorstudios */
const WIX_QUOTES = [
  {
    quote: "Creation through collaboration, where no artist stands alone.",
    name: "Spector Studios",
    role: "Welcome",
  },
  {
    quote:
      "We empower talent, sponsors, and organizations in the film industry. Subscribing unlocks new tabs, adds members to the Talent Pool, and shares community events.",
    name: "About us",
    role: "Creation Through Collaboration",
  },
  {
    quote:
      "The film industry platform for creators. Build your profile, complete training, and connect with opportunities.",
    name: "Our platform",
    role: "What we offer",
  },
];

export default function HomeSections() {
  return (
    <div className="relative z-10 max-w-5xl mx-auto px-4 pb-20 space-y-20">
      {/* About us — sample from Wix */}
      <section className="surface-card p-8 sm:p-10" aria-labelledby="about-heading">
        <h2 id="about-heading" className="gold-3d-solid text-2xl sm:text-3xl font-bold mb-2">
          About us
        </h2>
        <p className="text-gold-700 font-semibold tracking-wide text-sm uppercase mb-6">
          Creation Through Collaboration
        </p>
        <p className="text-slate-600 leading-relaxed max-w-3xl mb-6">
          We empower talent, sponsors, and organizations in the film industry. Subscribing unlocks new
          tabs, adds members to the Talent Pool, and shares community events, alongside training, verified
          hours, and the creator directory on this platform.
        </p>
        <ul className="space-y-3 text-slate-600 max-w-3xl list-disc list-inside">
          <li>Accessible training so crew can grow with confidence.</li>
          <li>Transparent, admin-verified hours where your experience counts.</li>
          <li>A professional home for film and television creators, not a generic social feed.</li>
        </ul>
        <p className="mt-6 text-sm">
          <Link href="/about" className="text-gold-800 font-semibold hover:underline">
            About us and the CEO
          </Link>
        </p>
      </section>

      {/* Quotes — from Wix / site voice */}
      <section aria-labelledby="quotes-heading">
        <h2
          id="quotes-heading"
          className="gold-3d-solid text-2xl sm:text-3xl font-bold mb-2 text-center"
        >
          Words we live by
        </h2>
        <p className="text-slate-500 text-center text-sm mb-10 max-w-xl mx-auto">
          Pulled from our public site: clean, professional, collaborator-first.
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          {WIX_QUOTES.map((item) => (
            <blockquote
              key={item.role + item.name}
              className="surface-card p-6 flex flex-col border-t-4 border-gold-400 shadow-md shadow-cloud-dusk/10"
            >
              <Star className="w-5 h-5 text-gold-500 mb-3 opacity-90" aria-hidden />
              <p className="text-slate-700 leading-relaxed text-sm flex-1">
                <span className="text-gold-600">&ldquo;</span>
                {item.quote}
                <span className="text-gold-600">&rdquo;</span>
              </p>
              <footer className="mt-5 pt-4 border-t border-slate-100">
                <p className="font-semibold text-cloud-dusk text-sm">{item.name}</p>
                <p className="text-slate-500 text-xs mt-0.5">{item.role}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Points system */}
      <section className="surface-card p-8 sm:p-10" aria-labelledby="points-heading">
        <div className="flex items-start gap-3 mb-4">
          <Trophy className="w-8 h-8 text-gold-600 shrink-0 mt-1" aria-hidden />
          <div>
            <h2
              id="points-heading"
              className="gold-3d-solid text-2xl sm:text-3xl font-bold mb-1 uppercase tracking-wide"
            >
              How points work
            </h2>
            <p className="text-slate-600 max-w-3xl">
              Earn points for training, workshops, and verified hours. The member directory ranks
              highest points first, then by name. Sign in to see each listing's points.
            </p>
          </div>
        </div>
        <ul className="mt-6 space-y-4 max-w-3xl">
          <li className="flex gap-3 rounded-xl border border-slate-200 bg-white/80 p-4">
            <Sparkles className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" aria-hidden />
            <div>
              <p className="font-semibold text-cloud-dusk uppercase tracking-wide">Online training modules</p>
              <p className="text-slate-600 text-sm mt-1">
                <strong className="text-cloud-dusk">10 points</strong> per completed module.
              </p>
            </div>
          </li>
          <li className="flex gap-3 rounded-xl border border-slate-200 bg-white/80 p-4">
            <CalendarDays className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" aria-hidden />
            <div>
              <p className="font-semibold text-cloud-dusk uppercase tracking-wide">Workshop days (in person)</p>
              <p className="text-slate-600 text-sm mt-1">
                <strong className="text-cloud-dusk">20 points</strong> per approved workshop day.
              </p>
            </div>
          </li>
          <li className="flex gap-3 rounded-xl border border-slate-200 bg-white/80 p-4">
            <FileUp className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" aria-hidden />
            <div>
              <p className="font-semibold text-cloud-dusk uppercase tracking-wide">Verified call sheet hours</p>
              <p className="text-slate-600 text-sm mt-1">
                <strong className="text-cloud-dusk">1 point</strong> per hour after an admin confirms
                the signed call sheet. Uploading does not add points.
              </p>
            </div>
          </li>
          <li className="flex gap-3 rounded-xl border border-slate-200 bg-white/80 p-4">
            <Users className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" aria-hidden />
            <div>
              <p className="font-semibold text-cloud-dusk uppercase tracking-wide">Directory ranking</p>
              <p className="text-slate-600 text-sm mt-1">
                Listings sort by highest points, then by name. Signed in members see the points on
                each card. Visitors see the same order without the number.
              </p>
            </div>
          </li>
        </ul>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          <Link
            href="/training"
            className="inline-flex text-gold-800 font-semibold text-sm hover:text-gold-900 underline underline-offset-4"
          >
            Go to training modules
          </Link>
          <Link
            href="/directory"
            className="inline-flex text-gold-800 font-semibold text-sm hover:text-gold-900 underline underline-offset-4"
          >
            View the member directory
          </Link>
        </div>
      </section>

      {/* Upcoming workshop */}
      <section
        className="rounded-2xl border border-gold-200/80 bg-gradient-to-br from-gold-50/90 to-white p-8 sm:p-10 shadow-sm shadow-cloud-dusk/5"
        aria-labelledby="workshop-upcoming-heading"
      >
        <h2 id="workshop-upcoming-heading" className="text-cloud-dusk text-xl font-bold mb-2">
          Latest workshop
        </h2>
        <p className="text-slate-700 max-w-2xl">
          Locked In was a 24-hour write-and-shoot. YES AND... was 48 hours: production on day
          one, editing on day two. Photos and more are on the Workshops page. Workshop days earn{" "}
          <strong className="text-cloud-dusk">20 points per day</strong>.
        </p>
        <Link
          href="/workshops"
          className="inline-flex mt-6 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold py-3 px-5 hover:from-gold-400 hover:to-gold-500 transition-colors shadow-md shadow-gold-900/15"
        >
          Workshops and calendar
        </Link>
      </section>

      {/* Programs */}
      <section className="surface-card p-8 sm:p-10" aria-labelledby="programs-heading">
        <h2 id="programs-heading" className="gold-3d-solid text-2xl sm:text-3xl font-bold mb-4">
          Programs
        </h2>
        <p className="text-slate-600 mb-6 max-w-3xl">
          Core offerings: training, visibility, and live events.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            href="/training"
            className="rounded-xl border border-slate-200 bg-white/80 p-5 hover:border-gold-300 hover:bg-gold-50/40 transition-colors"
          >
            <h3 className="font-semibold text-cloud-dusk mb-1">Training modules</h3>
            <p className="text-sm text-slate-600">Video modules and points.</p>
          </Link>
          <Link
            href="/directory"
            className="rounded-xl border border-slate-200 bg-white/80 p-5 hover:border-gold-300 hover:bg-gold-50/40 transition-colors"
          >
            <h3 className="font-semibold text-cloud-dusk mb-1">Creators and crew directory</h3>
            <p className="text-sm text-slate-600">Browse by role. Listings are approved before publishing.</p>
          </Link>
          <Link
            href="/workshops"
            className="rounded-xl border border-slate-200 bg-white/80 p-5 hover:border-gold-300 hover:bg-gold-50/40 transition-colors"
          >
            <h3 className="font-semibold text-cloud-dusk mb-1">Workshops</h3>
            <p className="text-sm text-slate-600">Live sessions and community events.</p>
          </Link>
          <Link
            href="/hours"
            className="rounded-xl border border-slate-200 bg-white/80 p-5 hover:border-gold-300 hover:bg-gold-50/40 transition-colors"
          >
            <h3 className="font-semibold text-cloud-dusk mb-1">Call Sheets & Hours</h3>
            <p className="text-sm text-slate-600">
              Upload signed call sheets and log hours. Each verified hour is 1 point.
            </p>
          </Link>
          <Link
            href="/funding"
            className="rounded-xl border border-slate-200 bg-white/80 p-5 hover:border-gold-300 hover:bg-gold-50/40 transition-colors"
          >
            <h3 className="font-semibold text-cloud-dusk mb-1">Funding Finder</h3>
            <p className="text-sm text-slate-600">
              Canadian grants, funds, tax credits, labs, and residencies.
            </p>
          </Link>
        </div>
        <p className="text-slate-500 text-sm mt-8">
          <Link href="/contact" className="text-gold-800 font-medium hover:underline">
            Contact us
          </Link>{" "}
          or read our{" "}
          <Link href="/privacy" className="text-gold-800 font-medium hover:underline">
            privacy policy
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
