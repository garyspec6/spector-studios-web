import Link from "next/link";
import Logo from "@/components/Logo";
import { PORTFOLIO_URL } from "@/lib/portfolio";

export default function Footer() {
  return (
    <footer className="py-10 px-4 text-center text-slate-500 text-sm border-t border-slate-200/70 bg-white/50 backdrop-blur-sm space-y-3">
      <Link href="/" className="inline-flex" aria-label="Spector Studios home">
        <Logo size={72} alt="" className="h-16 w-16" />
      </Link>
      <p>
        © {new Date().getFullYear()} SpectorStudios. Training • Certification • Career Development
        for film.
      </p>
      <p className="flex flex-wrap justify-center gap-x-4 gap-y-1">
        <Link href="/about" className="text-gold-800 hover:text-gold-900 font-medium">
          About
        </Link>
        <Link href="/blog" className="text-gold-800 hover:text-gold-900 font-medium">
          Blog
        </Link>
        <Link href="/funding" className="text-gold-800 hover:text-gold-900 font-medium">
          Funding
        </Link>
        <Link href="/contact" className="text-gold-800 hover:text-gold-900 font-medium">
          Contact
        </Link>
        <Link href="/donate" className="text-gold-800 hover:text-gold-900 font-medium">
          Donate
        </Link>
        <Link href="/privacy" className="text-gold-800 hover:text-gold-900 font-medium">
          Privacy
        </Link>
        <Link href="/terms" className="text-gold-800 hover:text-gold-900 font-medium">
          Terms
        </Link>
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-gold-800 hover:text-gold-900 font-medium"
        >
          Riley Spector portfolio
        </a>
      </p>
    </footer>
  );
}
