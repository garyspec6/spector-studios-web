import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import {
  CEO_BIO_PARAGRAPHS,
  CEO_CONTACT_LINE,
  CEO_NAME,
  CEO_TAGLINE,
  PORTFOLIO_URL,
} from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "About | Spector Studios",
  description: "About Spector Studios and CEO Riley Spector.",
};

export default function AboutPage() {
  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-10">
        <section>
          <h1 className="gold-3d-solid text-3xl font-bold mb-2">About us</h1>
          <p className="text-gold-700 font-semibold tracking-wide text-sm uppercase mb-6">
            Creation Through Collaboration
          </p>
          <p className="text-slate-600 leading-relaxed">
            We empower talent, sponsors, and organizations in the film industry. Subscribing unlocks
            new tabs, adds members to the Talent Pool, and shares community events, alongside training,
            verified hours, and the creator directory on this platform.
          </p>
        </section>

        <section className="surface-card p-6 sm:p-8" aria-labelledby="ceo-heading">
          <h2 id="ceo-heading" className="gold-3d-solid text-2xl font-bold mb-6">
            About the CEO
          </h2>
          <div className="flex flex-col md:flex-row md:items-start gap-6 md:gap-8">
            <div className="mx-auto md:mx-0 w-full max-w-[16rem] shrink-0">
              <div className="rounded-2xl border-2 border-gold-400 p-1.5 bg-white shadow-md shadow-cloud-dusk/10">
                <Image
                  src="/ceo-headshot.jpg"
                  alt="Riley Spector, CEO of Spector Studios"
                  width={724}
                  height={1086}
                  className="w-full h-auto rounded-xl object-cover object-top"
                  priority
                />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-cloud-dusk font-semibold text-lg">{CEO_NAME}</p>
              <p className="text-slate-500 italic mb-5">{CEO_TAGLINE}</p>
              <div className="space-y-4">
                {CEO_BIO_PARAGRAPHS.map((p) => (
                  <p key={p.slice(0, 40)} className="text-slate-700 leading-relaxed">
                    {p}
                  </p>
                ))}
              </div>
              <p className="text-slate-600 mt-5">{CEO_CONTACT_LINE}</p>
              <a
                href={PORTFOLIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold py-3 px-5 hover:from-gold-400 hover:to-gold-500 transition-colors shadow-md shadow-gold-900/15"
              >
                View my portfolio
              </a>
              <p className="mt-4 text-sm">
                <Link href="/blog" className="font-medium text-gold-800 hover:underline">
                  Read the blog
                </Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
