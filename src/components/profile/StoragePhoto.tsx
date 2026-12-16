"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { PROFILE_PHOTO_BUCKET, withCacheBust } from "@/lib/profile-photos";

export default function StoragePhoto({
  path,
  alt,
  className,
  version,
}: {
  path: string;
  alt: string;
  className?: string;
  version?: string;
}) {
  const [src, setSrc] = useState<string | null>(null);
  const bust = version || path;

  useEffect(() => {
    let gone = false;
    setSrc(null);
    const supabase = createClient();
    supabase.storage
      .from(PROFILE_PHOTO_BUCKET)
      .createSignedUrl(path, 3600)
      .then(({ data }) => {
        if (!gone && data?.signedUrl) setSrc(withCacheBust(data.signedUrl, bust));
      });
    return () => {
      gone = true;
    };
  }, [path, bust]);

  if (!src) {
    return <div className={`bg-slate-100 ${className || ""}`} aria-hidden />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={src}
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
    />
  );
}
