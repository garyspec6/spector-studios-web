import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";

export type WorkshopPhoto = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

type WorkshopEventProps = {
  kicker: string;
  title: string;
  paragraphs: string[];
  skills: string[];
  photos: WorkshopPhoto[];
  hero?: {
    src: string;
    alt: string;
    width: number;
    height: number;
    href?: string;
    layout?: "aside" | "banner";
  };
  cta?: {
    href: string;
    label: string;
  };
};

export default function WorkshopEvent({
  kicker,
  title,
  paragraphs,
  skills,
  photos,
  hero,
  cta,
}: WorkshopEventProps) {
  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <Link
          href="/workshops"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gold-800 hover:text-gold-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden />
          All workshops
        </Link>

        <article className="surface-card p-6 sm:p-8">
          <p className="text-gold-800 text-xs font-semibold tracking-[0.16em] uppercase mb-2">
            {kicker}
          </p>
          <h1 className="gold-3d-solid text-3xl sm:text-4xl font-bold mb-6">{title}</h1>

          {hero ? (
            <div
              className={
                hero.layout === "banner"
                  ? "space-y-6 mb-8"
                  : "grid md:grid-cols-[minmax(0,240px)_1fr] gap-8 items-start mb-8"
              }
            >
              {hero.href ? (
                <a
                  href={hero.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-xl overflow-hidden border border-slate-200 shadow-md shadow-cloud-dusk/10 hover:opacity-95 transition-opacity"
                >
                  <Image
                    src={hero.src}
                    alt={hero.alt}
                    width={hero.width}
                    height={hero.height}
                    priority
                    className="w-full h-auto"
                  />
                </a>
              ) : (
                <div className="rounded-xl overflow-hidden border border-slate-200 shadow-md shadow-cloud-dusk/10">
                  <Image
                    src={hero.src}
                    alt={hero.alt}
                    width={hero.width}
                    height={hero.height}
                    priority
                    className="w-full h-auto"
                  />
                </div>
              )}
              <div>
                {paragraphs.map((text) => (
                  <p key={text.slice(0, 40)} className="text-slate-700 leading-relaxed mb-4 last:mb-0">
                    {text}
                  </p>
                ))}
                <ul className="flex flex-wrap gap-2 mt-6 mb-6">
                  {skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full border border-gold-200 bg-gold-50/80 px-3 py-1 text-sm text-cloud-dusk"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
                {cta ? (
                  <a
                    href={cta.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-white text-sm font-semibold py-3 px-5 hover:from-gold-400 hover:to-gold-500 transition-colors shadow-md shadow-gold-900/20"
                  >
                    {cta.label}
                    <ExternalLink className="w-4 h-4" aria-hidden />
                  </a>
                ) : null}
              </div>
            </div>
          ) : (
            <>
              {paragraphs.map((text) => (
                <p key={text.slice(0, 40)} className="text-slate-700 leading-relaxed mb-4">
                  {text}
                </p>
              ))}
              <ul className="flex flex-wrap gap-2 mb-6">
                {skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full border border-gold-200 bg-gold-50/80 px-3 py-1 text-sm text-cloud-dusk"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            {photos.map((photo) => (
              <figure
                key={photo.src}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  className="w-full h-auto"
                />
                <figcaption className="px-3 py-2 text-sm text-slate-600">{photo.caption}</figcaption>
              </figure>
            ))}
          </div>
        </article>
      </div>
    </main>
  );
}
