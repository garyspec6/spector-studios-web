"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { PROFILE_PHOTO_BUCKET } from "@/lib/profile-photos";

export default function StoragePhoto({
  path,
  alt,
  className,
}: {
  path: string;
  alt: string;
  className?: string;
}) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let gone = false;
    const supabase = createClient();
    supabase.storage
      .from(PROFILE_PHOTO_BUCKET)
      .createSignedUrl(path, 3600)
      .then(({ data }) => {
        if (!gone && data?.signedUrl) setSrc(data.signedUrl);
      });
    return () => {
      gone = true;
    };
  }, [path]);

  if (!src) {
    return <div className={`bg-slate-100 ${className || ""}`} aria-hidden />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
    />
  );
}
