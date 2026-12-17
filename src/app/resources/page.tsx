"use client";

import Link from "next/link";
import { ExternalLink, Shield, Phone, Mail, FileUp, Banknote } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type ResourceItem = { label: string; desc: string; link?: string };

const sections: { title: string; icon: LucideIcon; items: ResourceItem[] }[] = [
  {
    title: "Immediate on-set complaints",
    icon: Shield,
    items: [
      { label: "Production management", desc: "Report safety concerns to the 1st Assistant Director, Production Manager, or designated safety officer on the call sheet." },
      { label: "Intimacy coordinator", desc: "For issues regarding intimate scenes, contact the assigned intimacy coordinator." },
      { label: "Right to refuse work", desc: "In Ontario, workers have the right to refuse work they believe is unsafe." },
    ],
  },
  {
    title: "Union and guild reporting",
    icon: Phone,
    items: [
      { label: "ACTRA (performers)", desc: "Contact your Business Representative or OSLO (On-Set Liaison Officer).", link: "https://actra.ca/" },
      { label: "HAVEN Helpline (24/7)", desc: "Emergency/harassment. Call 1-855-201-7823 or use HAVEN Online reporting.", link: "https://havenonline.ca/emergency-mental-help/" },
      { label: "IATSE Safety Hotline", desc: "844-422-9273 (844-IA AWARE) for camera/crafts.", link: "https://www.iatse.net/" },
      { label: "SAG-AFTRA safety hotline", desc: "24-hour hotline: 844-SAFER-SET (844-723-3773).", link: "https://www.sagaftra.org/" },
    ],
  },
  {
    title: "Workplace health & safety",
    icon: Shield,
    items: [
      { label: "Ontario Ministry of Labour", desc: "Health & Safety Contact Centre: 1-877-202-0008.", link: "https://www.ontario.ca/page/ministry-labour" },
      { label: "British Columbia", desc: "WorkSafeBC or Actsafe Safety Association.", link: "https://www.actsafe.ca/" },
      { label: "FilmSafety.ca", desc: "Ontario film industry safety guidelines and contacts.", link: "https://www.filmsafety.ca/" },
    ],
  },
  {
    title: "Harassment and unethical behaviour",
    icon: Mail,
    items: [
      { label: "Telefilm Canada", desc: "For productions receiving funding: report to legal@telefilm.ca.", link: "https://telefilm.ca/en/who-we-are/transparency/formal-complaints-from-the-public" },
      { label: "Time's Up Legal Defense Fund", desc: "Legal support regarding sexual harassment.", link: "https://nwlc.org/times-up-legal-defense-fund/" },
      { label: "Women in Film", desc: "323-545-0333", link: "https://womeninfilm.org/" },
      { label: "RAINN", desc: "Rape, Abuse & Incest National Network: 800-656-HOPE.", link: "https://www.rainn.org/" },
    ],
  },
  {
    title: "Location and permit complaints",
    icon: Mail,
    items: [
      { label: "Toronto", desc: "Film permitting and complaints: filmtoronto@toronto.ca. Permits: FilmPal portal.", link: "https://www.toronto.ca/business-economy/industry-sector-support/film/film-permitting/" },
      { label: "Montreal", desc: "Bureau du cinéma et de la télévision de Montréal.", link: "https://montreal.ca/unites/bureau-du-cinema-et-de-la-television-de-montreal" },
    ],
  },
  {
    title: "Content and broadcasting",
    icon: ExternalLink,
    items: [
      { label: "CBSC", desc: "Canadian Broadcast Standards Council for inappropriate content on private TV/radio.", link: "https://www.cbsc.ca/" },
      { label: "CRTC", desc: "Complaints regarding TV services that cannot be resolved with the provider.", link: "https://crtc.gc.ca/" },
    ],
  },
  {
    title: "Training and accessibility",
    icon: Shield,
    items: [
      { label: "AODA free online training", desc: "Accessibility training for Ontario.", link: "https://www.aoda.ca/free-online-training/" },
      { label: "Actsafe: Motion Picture Safety", desc: "Safety for supervisors workshop.", link: "https://actsafe.ca/topic/supervisors/motion-picture-safety-for-supervisors-workshop/" },
      { label: "Accessible events in Toronto", desc: "Planning for accessibility.", link: "https://www.destinationtoronto.com/meetings/blog/post/accessible-events-toronto-planning-for-impaired/" },
    ],
  },
];

export default function ResourcesPage() {
  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">Industry Safety Resource Hub</h1>
        <p className="text-slate-600 mb-8">
          This page directs you to official reporting channels. Spector Studios does not investigate complaints. We connect you with the appropriate bodies.
        </p>

        <Link
          href="/hours"
          className="block rounded-xl border border-gold-200 bg-white p-6 shadow-sm mb-8 hover:border-gold-400 hover:bg-gold-50/40 transition-colors"
        >
          <h2 className="text-xl font-semibold text-cloud-dusk mb-2 flex items-center gap-2">
            <FileUp className="w-5 h-5 text-gold-600" />
            Call Sheets & Hours
          </h2>
          <p className="text-slate-600 text-sm">
            Upload a signed call sheet with every hours entry. Hours cannot be submitted without
            one. An admin verifies them before they count on your profile. Each verified hour is 1
            point. Approved members can use this tracker.
          </p>
          <p className="text-gold-800 text-sm font-semibold mt-3">Open call sheets</p>
        </Link>

        <Link
          href="/funding"
          className="block rounded-xl border border-gold-200 bg-white p-6 shadow-sm mb-8 hover:border-gold-400 hover:bg-gold-50/40 transition-colors"
        >
          <h2 className="text-xl font-semibold text-cloud-dusk mb-2 flex items-center gap-2">
            <Banknote className="w-5 h-5 text-gold-600" />
            Funding Finder
          </h2>
          <p className="text-slate-600 text-sm">
            Browse Canadian film grants, funds, tax credits, labs, and residencies. Confirm every
            amount and date with the funder. Approved members can save listings and see deadline
            countdowns.
          </p>
          <p className="text-gold-800 text-sm font-semibold mt-3">Open Funding Finder</p>
        </Link>

        <div className="rounded-xl border border-gold-200 bg-gold-50 p-4 mb-8 text-gold-800">
          <p className="font-medium">For urgent safety or harassment concerns</p>
          <p className="text-sm mt-1">Contact the appropriate union, provincial authority, or helpline below as soon as possible.</p>
        </div>

        <div className="space-y-8">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <section
                key={section.title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
                  <Icon className="w-5 h-5 text-gold-600" />
                  {section.title}
                </h2>
                <ul className="space-y-4">
                  {section.items.map((item) => (
                    <li key={item.label} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                        <div>
                          <p className="font-medium text-slate-800">{item.label}</p>
                          <p className="text-sm text-slate-600 mt-0.5">{item.desc}</p>
                        </div>
                        {item.link && (
                          <a
                            href={item.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 inline-flex items-center gap-1 text-gold-600 hover:text-gold-700 font-medium text-sm"
                          >
                            Visit <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <p className="text-slate-500 text-sm mt-8 text-center">
          This list is provided for reference. Contact information may change. Verify details on official websites.
        </p>
      </div>
    </main>
  );
}
