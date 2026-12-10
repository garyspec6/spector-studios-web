import { Building2, Clapperboard, HeartHandshake } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Partners | SpectorStudios",
  description:
    "Film organizations, charities needing media, and industry partners working with SpectorStudios.",
};

const sections = [
  {
    title: "Film organizations",
    icon: Clapperboard,
    lead: "Guilds, associations, and regional film bodies that support training, safety, and crew development.",
    bullets: [
      "Partner on workshops, screenings, and member outreach",
      "Cross-promote programs and certification pathways",
      "Align with industry standards and best practices",
    ],
  },
  {
    title: "Charities needing media",
    icon: HeartHandshake,
    lead: "Non-profits and community groups looking for production help, storytelling, or donated media capacity.",
    bullets: [
      "Connect volunteers and emerging crew with meaningful projects",
      "Template agreements and credit guidelines (as you formalize the program)",
      "Highlight impact stories on the community side of the platform",
    ],
  },
  {
    title: "Industry partners",
    icon: Building2,
    lead: "Rentals, post houses, festivals, streamers, and employers who want access to trained talent.",
    bullets: [
      "Equipment discounts and verified listings (ties to your vendor tiers)",
      "Early access to directory and call-sheet verified crew",
      "Sponsorship and workshop hosting opportunities",
    ],
  },
];

export default function PartnersPage() {
  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">Partners</h1>
        <p className="text-slate-600 mb-10">
          We work with organizations across the ecosystem. Use this page to explain who you partner
          with and how to get involved â€” swap bullet copy for real partner names and programs when
          ready.
        </p>

        <div className="space-y-8">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <section
                key={section.title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h2 className="text-xl font-semibold text-slate-800 mb-3 flex items-center gap-2">
                  <Icon className="w-6 h-6 text-gold-600" strokeWidth={1.75} />
                  {section.title}
                </h2>
                <p className="text-slate-600 mb-4">{section.lead}</p>
                <ul className="list-disc list-inside space-y-2 text-slate-700 text-sm">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
