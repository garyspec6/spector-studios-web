"use client";

import StoragePhoto from "@/components/profile/StoragePhoto";
import {
  latestPublicPhotos,
  photoCacheKey,
  photoKindLabel,
  type ProfileImageRow,
  type ProfilePhotoKind,
  type PublicPhoto,
} from "@/lib/profile-photos";

export default function PublicProfilePhotos({
  photos,
  compact = false,
  name,
}: {
  photos: PublicPhoto[] | Pick<ProfileImageRow, "kind" | "storage_path">[];
  compact?: boolean;
  name?: string | null;
}) {
  const latest = latestPublicPhotos(photos);
  const headshot = latest.find((row) => row.kind === "headshot");
  const logo = latest.find((row) => row.kind === "company_logo");
  if (!headshot && !logo) return null;
  const headSize = compact ? "h-16 w-16" : "h-24 w-24";
  const logoSize = compact ? "h-12 w-12" : "h-16 w-16";
  return (
    <div className={`flex items-start gap-3 w-full ${compact ? "mb-3" : "mb-4"}`}>
      {headshot && (
        <StoragePhoto
          key={photoCacheKey(headshot)}
          path={headshot.storage_path}
          version={photoCacheKey(headshot)}
          alt={`${name || "Member"} ${photoKindLabel(headshot.kind as ProfilePhotoKind).toLowerCase()}`}
          className={`${headSize} rounded-lg border border-slate-200 bg-slate-50 object-cover shrink-0`}
        />
      )}
      {logo && (
        <StoragePhoto
          key={photoCacheKey(logo)}
          path={logo.storage_path}
          version={photoCacheKey(logo)}
          alt={`${name || "Member"} ${photoKindLabel(logo.kind as ProfilePhotoKind).toLowerCase()}`}
          className={`${logoSize} rounded-lg border border-slate-200 bg-slate-50 object-contain shrink-0 ml-auto`}
        />
      )}
    </div>
  );
}
