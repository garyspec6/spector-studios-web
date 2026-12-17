import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import WorkshopCalendar from "@/components/workshops/WorkshopCalendar";
import WorkshopAttendance from "@/components/workshops/WorkshopAttendance";
import WorkshopNotifyForm from "@/components/workshops/WorkshopNotifyForm";
import { isStripeConfigured } from "@/lib/stripe";
import { WORKSHOP_PRICE_CAD, seriesDateRangeLabel } from "@/lib/workshop-events";

const rangeLabel = seriesDateRangeLabel();

export const metadata: Metadata = {
  title: "Workshops | Spector Studios",
  description: `Winter 2026 workshop series alternating Saturdays and Sundays, 1:00–2:00 PM local, ${rangeLabel}. $${WORKSHOP_PRICE_CAD} CAD each, 60 spots. Past fast-film workshops: Locked In and YES AND...`,
};

const workshops = [
  {
    href: "/workshops/locked-in",
    image: "/workshops/locked-in/circle.jpg",
    alt: "The Locked In workshop group seated in a circle",
    kicker: "24-hour fast film",
    title: "Locked In",
  },
  {
    href: "/workshops/yes-and",
    image: "/workshops/yes-and/group.jpg",
    alt: "The YES AND... workshop crew posed with the camera and whiteboards",
    kicker: "48-hour fast film",
    title: "YES AND...",
  },
];

export default function WorkshopsPage() {
  const stripeReady = isStripeConfigured();

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">Workshops</h1>
        <p className="text-slate-600 mb-8 max-w-2xl">
          Winter 2026 series alternates Saturday and Sunday, 1:00–2:00 PM local
          {rangeLabel ? ` (${rangeLabel})` : ""}. Each workshop is ${WORKSHOP_PRICE_CAD} CAD with 60
          spots. Sign up on the calendar below. Past fast-film workshops are under the calendar.
          Workshop emails and attendance claims are at the bottom of this page.
        </p>

        <div className="mb-12">
          <WorkshopCalendar stripeReady={stripeReady} />
        </div>

        <h2 className="gold-3d-solid text-2xl font-bold mb-4">Past workshops</h2>
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {workshops.map((workshop) => (
            <Link
              key={workshop.href}
              href={workshop.href}
              className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-cloud-dusk/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={workshop.image}
                  alt={workshop.alt}
                  fill
                  sizes="(min-width: 768px) 480px, 100vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="px-5 py-4">
                <p className="text-gold-800 text-xs font-semibold tracking-[0.16em] uppercase">
                  {workshop.kicker}
                </p>
                <h2 className="text-cloud-dusk text-2xl font-bold mt-1">{workshop.title}</h2>
                <p className="mt-2 text-sm font-semibold text-gold-700 group-hover:text-gold-800">
                  Learn more
                </p>
              </div>
            </Link>
          ))}
        </div>

        <WorkshopNotifyForm source="workshops" />

        <WorkshopAttendance />
      </div>
    </main>
  );
}
