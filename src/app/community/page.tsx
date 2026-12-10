"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Facebook,
  Video,
  MessageCircle,
  Accessibility,
  HardHat,
  ExternalLink,
} from "lucide-react";
import CommunityDiscussions from "@/components/community/CommunityDiscussions";

type TabId =
  | "blog"
  | "facebook"
  | "video-hub"
  | "discussions"
  | "aoda"
  | "actsafe";

const tabs: { id: TabId; label: string; icon: typeof BookOpen }[] = [
  { id: "blog", label: "Blog", icon: BookOpen },
  { id: "facebook", label: "Facebook group", icon: Facebook },
  { id: "video-hub", label: "Video hub", icon: Video },
  { id: "discussions", label: "Discussions", icon: MessageCircle },
  { id: "aoda", label: "AODA Training", icon: Accessibility },
  { id: "actsafe", label: "Motion Picture Safety (Actsafe)", icon: HardHat },
];

const facebookGroupUrl = process.env.NEXT_PUBLIC_COMMUNITY_FACEBOOK_URL?.trim() || "";

export default function CommunityPage() {
  const [active, setActive] = useState<TabId>("blog");

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen bg-slate-50/50">
      <div className="max-w-4xl mx-auto">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">Community</h1>
        <p className="text-slate-600 mb-8">
          News, conversation, training, and resources for the SpectorStudios community.
        </p>

        <div className="flex flex-wrap gap-2 mb-8">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActive(id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                active === id
                  ? "bg-gold-500 text-white shadow-md"
                  : "bg-white text-slate-700 border border-slate-200 hover:border-gold-300"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm min-h-[280px]">
          {active === "blog" && (
            <section>
              <h2 className="text-xl font-semibold text-slate-800 mb-3">Blog</h2>
              <p className="text-slate-600 mb-4">
                Articles by Riley Spector, originally published on{" "}
                <a
                  href="https://rileyspectorr.wixsite.com/portfolio/blog"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold-800 font-medium hover:underline"
                >
                  her portfolio
                </a>
                .
              </p>
              <ul className="space-y-3">
                <li>
                  <Link href="/blog/building-bridges-networking-in-film-production" className="text-gold-800 font-medium hover:underline">
                    Building Bridges: Networking in Film Production
                  </Link>
                </li>
                <li>
                  <Link href="/blog/charitable-storytelling-making-an-impact-through-film" className="text-gold-800 font-medium hover:underline">
                    Charitable Storytelling: Making an Impact Through Film
                  </Link>
                </li>
                <li>
                  <Link href="/blog/unlocking-funding-for-film-and-tv-projects" className="text-gold-800 font-medium hover:underline">
                    Unlocking Funding for Film and TV Projects
                  </Link>
                </li>
              </ul>
              <p className="mt-4 text-sm">
                <Link href="/blog" className="text-gold-800 font-medium hover:underline">
                  All posts
                </Link>
              </p>
            </section>
          )}

          {active === "facebook" && (
            <section>
              <h2 className="text-xl font-semibold text-slate-800 mb-3">Facebook group</h2>
              <p className="text-slate-600 mb-4">
                Connect with other members, ask quick questions, and share opportunities.
              </p>
              {facebookGroupUrl ? (
                <a
                  href={facebookGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-gold-600 font-medium hover:text-gold-700"
                >
                  Open Facebook group
                  <ExternalLink className="w-4 h-4" />
                </a>
              ) : (
                <div className="rounded-lg border border-gold-200 bg-gold-50 p-4 text-gold-900 text-sm">
                  <p className="font-medium">Add your group link</p>
                  <p className="mt-1">
                    In <code className="bg-gold-100 px-1 rounded">web/.env.local</code>, set{" "}
                    <code className="bg-gold-100 px-1 rounded">NEXT_PUBLIC_COMMUNITY_FACEBOOK_URL</code>{" "}
                    to your Facebook group URL, then restart the dev server.
                  </p>
                </div>
              )}
            </section>
          )}

          {active === "video-hub" && (
            <section>
              <h2 className="text-xl font-semibold text-slate-800 mb-3">Video hub</h2>
              <p className="text-slate-600 mb-4">
                Curated training clips, guest talks, and set etiquette refreshes in one place.
              </p>
              <p className="text-slate-500 text-sm">Playlists and embeds coming soon.</p>
            </section>
          )}

          {active === "discussions" && <CommunityDiscussions />}

          {active === "aoda" && (
            <section>
              <h2 className="text-xl font-semibold text-slate-800 mb-3">AODA Training</h2>
              <p className="text-slate-600 mb-4">
                Ontario&apos;s Accessibility for Ontarians with Disabilities Act (AODA) sets
                expectations for accessible customer service and workplaces. Many productions and
                employers require completion of accessibility training.
              </p>
              <ul className="space-y-2 text-slate-700 text-sm mb-4">
                <li>
                  <a
                    href="https://www.accessforward.ca/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-gold-600 hover:text-gold-700"
                  >
                    AccessForward (Ontario training hub)
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.ontario.ca/document/accessibility-ontarians-disabilities-act-2005"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-gold-600 hover:text-gold-700"
                  >
                    AODA overview (Ontario.ca)
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
              </ul>
              <p className="text-slate-500 text-sm">
                Confirm with your employer or union which specific AODA module you must complete.
              </p>
            </section>
          )}

          {active === "actsafe" && (
            <section>
              <h2 className="text-xl font-semibold text-slate-800 mb-3">
                Motion Picture Safety for Supervisors (Actsafe)
              </h2>
              <p className="text-slate-600 mb-4">
                Actsafe is BC&apos;s health and safety association for motion picture and performing
                arts. Their supervisor-oriented training is widely recognized; verify with your
                jurisdiction and production which course satisfies your requirements.
              </p>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="https://www.actsafe.ca/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-gold-600 hover:text-gold-700"
                  >
                    Actsafe Safety Association
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.actsafe.ca/safety-courses/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-gold-600 hover:text-gold-700"
                  >
                    Actsafe course listings
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
              </ul>
            </section>
          )}
        </div>

        <p className="text-center text-slate-500 text-sm mt-8">
          <Link href="/" className="text-gold-600 hover:text-gold-700">
            Back to home
          </Link>
        </p>
      </div>
    </main>
  );
}
