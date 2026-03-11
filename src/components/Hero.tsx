export default function Hero() {
  return (
    <section
      className="relative min-h-[85vh] flex flex-col items-center justify-center overflow-hidden pt-24 pb-16 px-4"
      style={{
        background: "linear-gradient(180deg, #d4e9f7 0%, #e8f4fc 30%, #f0f7fc 60%, #f8fafc 100%)",
        backgroundImage: `
          linear-gradient(180deg, #d4e9f7 0%, #e8f4fc 30%, #f0f7fc 60%, #f8fafc 100%),
          radial-gradient(ellipse 80% 50% at 50% 20%, rgba(201, 162, 39, 0.08) 0%, transparent 50%),
          radial-gradient(circle at 20% 80%, rgba(196, 223, 245, 0.6) 0%, transparent 40%),
          radial-gradient(circle at 80% 60%, rgba(228, 244, 252, 0.8) 0%, transparent 40%)
        `,
      }}
    >
      {/* Decorative cloud shapes */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute w-96 h-48 rounded-full opacity-40"
          style={{
            top: "10%",
            left: "5%",
            background: "radial-gradient(circle, rgba(255,255,255,0.9) 0%, transparent 70%)",
            filter: "blur(20px)",
          }}
        />
        <div
          className="absolute w-80 h-40 rounded-full opacity-50"
          style={{
            top: "40%",
            right: "10%",
            background: "radial-gradient(circle, rgba(255,255,255,0.8) 0%, transparent 70%)",
            filter: "blur(24px)",
          }}
        />
        <div
          className="absolute w-72 h-36 rounded-full opacity-30"
          style={{
            bottom: "20%",
            left: "20%",
            background: "radial-gradient(circle, rgba(255,255,255,0.85) 0%, transparent 70%)",
            filter: "blur(16px)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        {/* Gold 3D Mission Statement */}
        <h1 className="gold-3d-solid text-3xl sm:text-4xl md:text-5xl font-bold mb-6 leading-tight">
          Training • Certification • Career Development
        </h1>
        <p className="text-slate-600 text-lg sm:text-xl max-w-2xl mx-auto mb-4">
          The film industry platform for creators. Build your profile, earn certifications, 
          and connect with opportunities.
        </p>
        <p className="text-slate-500 text-base max-w-xl mx-auto italic">
          &ldquo;LinkedIn + Masterclass + ProductionHub for film workers&rdquo;
        </p>
      </div>

      {/* Featured Creators - Film Slate Style */}
      <div className="relative z-10 w-full max-w-5xl mx-auto mt-16">
        <div
          className="rounded-2xl p-8 shadow-xl border-2"
          style={{
            background: "linear-gradient(145deg, #1e293b 0%, #334155 100%)",
            borderColor: "#475569",
            boxShadow: "0 25px 50px -12px rgba(30, 41, 59, 0.25), inset 0 1px 0 rgba(255,255,255,0.1)",
          }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-8 bg-amber-500 rounded" />
            <h2 className="text-amber-400 font-semibold text-lg tracking-wider uppercase">
              Featured Creators
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-xl p-4 border border-slate-600/50 bg-slate-800/30 hover:bg-slate-800/50 transition-colors"
              >
                <div className="aspect-video rounded-lg bg-slate-700/50 flex items-center justify-center mb-3">
                  <span className="text-slate-500 text-sm">Demo Reel</span>
                </div>
                <div className="h-4 rounded bg-slate-600/50 w-3/4 mb-2" />
                <div className="h-3 rounded bg-slate-600/30 w-1/2" />
              </div>
            ))}
          </div>
          <p className="text-slate-500 text-sm mt-4 text-center">
            Member directory coming soon — complete training to get listed
          </p>
        </div>
      </div>
    </section>
  );
}
