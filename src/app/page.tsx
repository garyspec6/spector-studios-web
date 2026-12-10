import Hero from "@/components/Hero";
import HomeSections from "@/components/HomeSections";
import SkyBackdrop from "@/components/SkyBackdrop";

export default function Home() {
  return (
    <main className="relative min-h-screen isolate">
      <SkyBackdrop />
      <div className="relative z-10">
        <Hero />
        <HomeSections />
      </div>
    </main>
  );
}
