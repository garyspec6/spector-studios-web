"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { PROFILE_PHOTO_BUCKET } from "@/lib/profile-photos";

async function objectUrlForPath(path: string): Promise<string | null> {
  const supabase = createClient();
  const downloaded = await supabase.storage.from(PROFILE_PHOTO_BUCKET).download(path);
  if (downloaded.data) return URL.createObjectURL(downloaded.data);

  const signed = await supabase.storage.from(PROFILE_PHOTO_BUCKET).createSignedUrl(path, 3600);
  if (!signed.data?.signedUrl) return null;
  const res = await fetch(signed.data.signedUrl, { cache: "no-store" });
  if (!res.ok) return null;
  return URL.createObjectURL(await res.blob());
}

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
    let objectUrl: string | null = null;
    setSrc(null);
    void objectUrlForPath(path).then((url) => {
      if (gone || !url) {
        if (url) URL.revokeObjectURL(url);
        return;
      }
      objectUrl = url;
      setSrc(url);
    });
    return () => {
      gone = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path, bust]);

  if (!src) {
    return <div className={`bg-slate-100 ${className || ""}`} aria-hidden />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={`${bust}:${src}`}
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
    />
  );
}
