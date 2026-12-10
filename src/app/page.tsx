import Link from "next/link";
import Hero from "@/components/Hero";
import HomeSections from "@/components/HomeSections";
import Logo from "@/components/Logo";
import SkyBackdrop from "@/components/SkyBackdrop";

export default function Home() {
  return (
    <main className="relative min-h-screen isolate">
      <SkyBackdrop />
      <div className="relative z-10">
        <Hero />
        <HomeSections />
        <footer className="py-10 px-4 text-center text-slate-500 text-sm border-t border-slate-200/70 bg-white/50 backdrop-blur-sm space-y-3">
          <Link href="/" className="inline-flex" aria-label="Spector Studios home">
            <Logo size={72} alt="" className="h-16 w-16" />
          </Link>
          <p>
            © {new Date().getFullYear()} SpectorStudios. Training • Certification • Career Development
            for film.
          </p>
          <p className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            <Link href="/contact" className="text-gold-800 hover:text-gold-900 font-medium">
              Contact
            </Link>
            <Link href="/privacy" className="text-gold-800 hover:text-gold-900 font-medium">
              Privacy
            </Link>
          </p>
        </footer>
      </div>
    </main>
  );
}
