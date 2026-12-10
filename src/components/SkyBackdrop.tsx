/**
 * Decorative full-bleed sky + soft clouds that fade into the sky (dispersing / wispy).
 */
export default function SkyBackdrop() {
  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      aria-hidden
    >
      <div
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(
              180deg,
              #3b82c4 0%,
              #5ba3d9 18%,
              #7ec0ea 42%,
              #9dd4f2 65%,
              #b8e0f7 82%,
              #d2ebfb 100%
            )
          `,
        }}
      />
      <div className="absolute inset-0 opacity-[0.12] bg-[radial-gradient(ellipse_80%_50%_at_50%_0%,#fff_0%,transparent_55%)]" />

      <DispersingCloud cloudKey="w0" variant="driftRight" className="left-[-12%] top-[2%] w-[min(110vw,28rem)] opacity-[0.95]" />
      <DispersingCloud cloudKey="w1" variant="driftLeft" className="right-[-14%] top-[10%] w-[min(105vw,26rem)] opacity-[0.88]" />
      <DispersingCloud cloudKey="w2" variant="thinLayer" className="left-[4%] top-[32%] w-[min(95vw,24rem)] opacity-[0.82]" />
      <DispersingCloud cloudKey="w3" variant="driftRight" className="right-[-6%] top-[40%] w-[min(100vw,27rem)] opacity-[0.9]" />
      <DispersingCloud cloudKey="w4" variant="driftLeft" className="left-[-10%] top-[54%] w-[min(98vw,25rem)] opacity-[0.78]" />
      <DispersingCloud cloudKey="w5" variant="thinLayer" className="right-[0%] top-[64%] w-[min(88vw,22rem)] opacity-[0.84]" />
      <DispersingCloud cloudKey="w6" variant="driftRight" className="left-[32%] top-[4%] w-[min(75vw,16rem)] opacity-[0.72]" />
      <DispersingCloud cloudKey="w7" variant="driftLeft" className="right-[28%] top-[22%] w-[min(70vw,15rem)] opacity-[0.68]" />
    </div>
  );
}

type CloudVariant = "driftRight" | "driftLeft" | "thinLayer";

type Wisp = {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rot: number;
  /** Picks softer gradient + scales ellipse opacity */
  strength: number;
};

const WISP_PRESETS: Record<CloudVariant, Wisp[]> = {
  driftRight: [
    { cx: 95, cy: 78, rx: 62, ry: 36, rot: -8, strength: 1 },
    { cx: 168, cy: 70, rx: 78, ry: 40, rot: 2, strength: 0.95 },
    { cx: 248, cy: 74, rx: 52, ry: 30, rot: 14, strength: 0.75 },
    { cx: 310, cy: 82, rx: 95, ry: 26, rot: 6, strength: 0.55 },
    { cx: 378, cy: 88, rx: 110, ry: 18, rot: 3, strength: 0.38 },
    { cx: 200, cy: 58, rx: 48, ry: 34, rot: -12, strength: 0.65 },
    { cx: 285, cy: 54, rx: 38, ry: 22, rot: 18, strength: 0.45 },
    { cx: 52, cy: 68, rx: 36, ry: 28, rot: -18, strength: 0.5 },
  ],
  driftLeft: [
    { cx: 325, cy: 76, rx: 64, ry: 38, rot: 10, strength: 1 },
    { cx: 252, cy: 68, rx: 76, ry: 42, rot: -4, strength: 0.92 },
    { cx: 175, cy: 72, rx: 54, ry: 32, rot: -14, strength: 0.72 },
    { cx: 108, cy: 80, rx: 88, ry: 24, rot: -6, strength: 0.5 },
    { cx: 42, cy: 86, rx: 100, ry: 16, rot: -2, strength: 0.35 },
    { cx: 288, cy: 56, rx: 44, ry: 30, rot: 16, strength: 0.58 },
    { cx: 138, cy: 52, rx: 40, ry: 26, rot: -20, strength: 0.48 },
    { cx: 365, cy: 62, rx: 32, ry: 20, rot: 22, strength: 0.42 },
  ],
  thinLayer: [
    { cx: 210, cy: 72, rx: 140, ry: 28, rot: -3, strength: 0.45 },
    { cx: 120, cy: 68, rx: 72, ry: 34, rot: 8, strength: 0.7 },
    { cx: 290, cy: 70, rx: 68, ry: 36, rot: -10, strength: 0.65 },
    { cx: 55, cy: 76, rx: 55, ry: 22, rot: -5, strength: 0.4 },
    { cx: 350, cy: 78, rx: 90, ry: 20, rot: 4, strength: 0.42 },
    { cx: 180, cy: 54, rx: 50, ry: 26, rot: 12, strength: 0.52 },
    { cx: 245, cy: 50, rx: 42, ry: 22, rot: -14, strength: 0.44 },
  ],
};

function DispersingCloud({
  cloudKey,
  variant,
  className,
}: {
  cloudKey: string;
  variant: CloudVariant;
  className?: string;
}) {
  const fadeId = `sky-fade-${cloudKey}`;
  const fadeSoftId = `sky-fadesoft-${cloudKey}`;
  const mistId = `sky-mist-${cloudKey}`;

  const wisps = WISP_PRESETS[variant];

  return (
    <svg
      className={`absolute block h-auto ${className ?? ""}`}
      viewBox="0 0 420 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={fadeId} cx="50%" cy="48%" r="52%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
          <stop offset="38%" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="72%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={fadeSoftId} cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.48" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <filter id={mistId} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3.2" />
        </filter>
      </defs>

      <g filter={`url(#${mistId})`}>
        {wisps.map((w, i) => {
          const useSoft = w.strength < 0.56;
          const fillId = useSoft ? fadeSoftId : fadeId;
          const ellipseOpacity = 0.35 + w.strength * 0.62;
          return (
            <ellipse
              key={i}
              cx={w.cx}
              cy={w.cy}
              rx={w.rx}
              ry={w.ry}
              fill={`url(#${fillId})`}
              opacity={ellipseOpacity}
              transform={`rotate(${w.rot} ${w.cx} ${w.cy})`}
            />
          );
        })}
      </g>
    </svg>
  );
}
