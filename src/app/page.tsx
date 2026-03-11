import Hero from "@/components/Hero";

export default function Home() {
  return (
    <main>
      <Hero />
      <footer className="py-8 px-4 text-center text-slate-500 text-sm border-t border-slate-200">
        © {new Date().getFullYear()} SpectorStudios. Training • Certification • Career Development for Film.
      </footer>
    </main>
  );
}
