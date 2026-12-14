"use client";

import { useState } from "react";
import { funderInitials, resolveFunderLogoUrl } from "@/lib/funding";

const SIZE_CLASS = {
  sm: "h-10 w-10 text-[11px]",
  md: "h-12 w-12 text-xs",
  lg: "h-16 w-16 sm:h-20 sm:w-20 text-sm sm:text-base",
};

export default function FunderLogo({
  funder,
  logoUrl,
  size = "md",
}: {
  funder: string;
  logoUrl?: string | null;
  size?: keyof typeof SIZE_CLASS;
}) {
  const [failed, setFailed] = useState(false);
  const src = resolveFunderLogoUrl({ funder, logo_url: logoUrl });
  const initials = funderInitials(funder);
  const box = `shrink-0 rounded-lg border border-slate-200 bg-white ${SIZE_CLASS[size]}`;

  if (!src || failed) {
    return (
      <span
        role="img"
        aria-label={funder}
        className={`${box} flex items-center justify-center bg-gold-50 text-gold-900 font-bold tracking-wide`}
      >
        {initials}
      </span>
    );
  }

  return (
    // Native img so a missing remote file never breaks the Next image optimizer.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={funder}
      className={`${box} object-contain p-1`}
      onError={() => setFailed(true)}
      onLoad={(event) => {
        const img = event.currentTarget;
        if (img.naturalWidth > 0 && img.naturalWidth < 32 && img.naturalHeight < 32) {
          setFailed(true);
        }
      }}
    />
  );
}
