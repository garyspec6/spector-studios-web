"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X, LogOut, User, Shield, ChevronDown } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { isAccountBlocked } from "@/lib/account-status";
import Logo from "@/components/Logo";
import { createClient } from "@/lib/supabase/client";
import { ListenNavButton, useListen } from "@/components/listen/ListenControl";
import { DyslexiaMenuButton, DyslexiaNavButton } from "@/components/dyslexia/DyslexiaMode";
import SiteSearch from "@/components/search/SiteSearch";
import { PUBLIC_MEMBERSHIP_PLANS } from "@/lib/membership-plans";

type NavLink = { href: string; label: string };

function byLabel(a: NavLink, b: NavLink) {
  return a.label.localeCompare(b.label, "en", { sensitivity: "base" });
}

const homeLink: NavLink = { href: "/", label: "Home" };

const primaryLinks: NavLink[] = [
  homeLink,
  ...[
    { href: "/community", label: "Community" },
    { href: "/directory", label: "Directory" },
    ...(PUBLIC_MEMBERSHIP_PLANS ? [{ href: "/payment", label: "Payment Tiers" }] : []),
    { href: "/resources", label: "Resources" },
    { href: "/training", label: "Training" },
    { href: "/workshops", label: "Workshops" },
  ].sort(byLabel),
];

const moreLinks: NavLink[] = [
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/hours", label: "Call Sheets & Hours" },
  { href: "/contact", label: "Contact" },
  { href: "/equipment-vendors", label: "Equipment & Vendors" },
  { href: "/funding", label: "Funding" },
  { href: "/jobs", label: "Jobs" },
  { href: "/partners", label: "Partners" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/venue-map", label: "Venue Map" },
].sort(byLabel);

const navLinks: NavLink[] = [
  homeLink,
  ...[...primaryLinks, ...moreLinks].filter((link) => link.href !== "/").sort(byLabel),
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const { user, isAdmin, accountStatus } = useAuth();
  const { setOpen: setListenOpen } = useListen();
  const blocked = isAccountBlocked(accountStatus, isAdmin);
  const accountHref = blocked ? "/account-status" : "/profile";
  const router = useRouter();

  async function handleLogout() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch (e) {
      console.error("[Navbar] Log out failed:", e);
    }
    router.push("/");
    router.refresh();
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/40 bg-white/80 backdrop-blur-xl shadow-sm shadow-cloud-dusk/[0.04]">
      <div className="max-w-6xl mx-auto px-3 sm:px-4">
        {/* Row 1: true center logo; actions in right third */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-2.5 sm:py-3">
          <div className="min-w-0 hidden md:flex justify-start items-center">
            <SiteSearch variant="desktop" />
          </div>

          <Link
            href="/"
            className="flex items-center justify-center gap-2.5 justify-self-center"
            onClick={() => setMobileOpen(false)}
          >
            <Logo
              size={56}
              priority
              alt=""
              className="h-11 w-11 sm:h-14 sm:w-14 shrink-0"
            />
            <span className="wordmark text-base sm:text-lg whitespace-nowrap">Spector Studios</span>
          </Link>

          <div className="flex justify-end items-center gap-2 lg:gap-3 min-w-0">
            {/* Desktop: account + donate */}
            <div className="hidden md:flex items-center gap-2 lg:gap-3 shrink-0">
            {user ? (
              <>
                {isAdmin && (
                  <>
                    <Link
                      href="/admin"
                      className="flex items-center gap-0.5 text-slate-600 hover:text-cloud-dusk text-xs font-medium whitespace-nowrap"
                    >
                      <Shield className="w-3.5 h-3.5" />
                      <span className="hidden lg:inline">Admin</span>
                    </Link>
                    <Link
                      href="/contracts"
                      className="hidden xl:flex text-slate-600 hover:text-cloud-dusk text-xs font-medium whitespace-nowrap"
                    >
                      Contracts
                    </Link>
                  </>
                )}
                <Link
                  href={accountHref}
                  className="flex items-center gap-0.5 text-slate-600 hover:text-cloud-dusk text-xs font-medium"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{blocked ? "Account" : "Profile"}</span>
                </Link>
                <button
                  type="button"
                  title="Log out"
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-slate-500 hover:text-cloud-dusk text-xs font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Log out</span>
                </button>
              </>
            ) : (
              <Link href="/login" className="text-slate-600 hover:text-cloud-dusk text-xs font-medium">
                Log in
              </Link>
            )}
              <DyslexiaNavButton />
              <ListenNavButton />
              <Link
                href="/donate"
                className="px-3 py-1.5 rounded-full bg-gradient-to-r from-gold-500 to-gold-600 text-white text-xs font-semibold hover:from-gold-600 hover:to-gold-700 transition-all shadow-sm shadow-gold-900/10 whitespace-nowrap"
              >
                Donate
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 text-slate-700 hover:bg-slate-100/80 rounded-lg shrink-0"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        <div className="md:hidden pb-3">
          <SiteSearch variant="mobile" />
        </div>

        {/* Row 2: Home first, then content categories A-Z, then More */}
        <div className="hidden md:flex flex-wrap justify-center items-center gap-x-2 sm:gap-x-2.5 gap-y-1 pb-2.5 border-t border-slate-200/60 pt-2 max-w-[min(100%,68rem)] mx-auto">
          {primaryLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-slate-600 hover:text-cloud-dusk text-[11px] sm:text-xs font-medium transition-colors px-1 py-0.5 rounded-md hover:bg-slate-100/80 whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              onBlur={() => setTimeout(() => setMoreOpen(false), 150)}
              className="inline-flex items-center gap-0.5 text-slate-600 hover:text-cloud-dusk text-[11px] sm:text-xs font-medium transition-colors px-1 py-0.5 rounded-md hover:bg-slate-100/80"
              aria-expanded={moreOpen}
              aria-haspopup="true"
            >
              More
              <ChevronDown className="w-3.5 h-3.5" aria-hidden />
            </button>
            {moreOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 mt-1 min-w-[12rem] rounded-xl border border-slate-200 bg-white py-1 shadow-lg z-50">
                {moreLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMoreOpen(false)}
                    className="block px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mobile dropdown */}
        {mobileOpen && (
          <div className="md:hidden py-3 border-t border-slate-200/80 max-h-[min(70vh,520px)] overflow-y-auto">
            <div className="flex flex-col gap-0.5">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 text-slate-700 hover:bg-slate-50 rounded-lg text-sm font-medium"
                >
                  {link.label}
                </Link>
              ))}
              {user ? (
                <>
                  {isAdmin && (
                    <>
                      <Link
                        href="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="px-3 py-2.5 text-slate-700 font-medium text-sm"
                      >
                        Admin
                      </Link>
                      <Link
                        href="/contracts"
                        onClick={() => setMobileOpen(false)}
                        className="px-3 py-2.5 text-slate-700 font-medium text-sm"
                      >
                        Contracts
                      </Link>
                    </>
                  )}
                  <Link
                    href={accountHref}
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 text-slate-700 font-medium text-sm"
                  >
                    {blocked ? "Account" : "Profile"}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      handleLogout();
                    }}
                    className="px-3 py-2.5 text-slate-700 font-medium text-sm text-left"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 text-slate-700 font-medium text-sm"
                >
                  Log in
                </Link>
              )}
              <DyslexiaMenuButton onDone={() => setMobileOpen(false)} />
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setListenOpen(true);
                }}
                className="px-3 py-2.5 text-slate-700 font-medium text-sm text-left"
              >
                Listen
              </button>
              <Link
                href="/donate"
                onClick={() => setMobileOpen(false)}
                className="mx-3 mt-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-gold-500 to-gold-600 text-white font-semibold text-center text-sm"
              >
                Donate
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
