"use client";

import StoragePhoto from "@/components/profile/StoragePhoto";
import { photoKindLabel, type ProfileImageRow, type ProfilePhotoKind } from "@/lib/profile-photos";

export default function PublicProfilePhotos({
  photos,
  compact = false,
  name,
}: {
  photos: Pick<ProfileImageRow, "kind" | "storage_path">[];
  compact?: boolean;
  name?: string | null;
}) {
  const headshot = photos.find((row) => row.kind === "headshot" && row.storage_path);
  const logo = photos.find((row) => row.kind === "company_logo" && row.storage_path);
  if (!headshot && !logo) return null;
  const headSize = compact ? "h-16 w-16" : "h-24 w-24";
  const logoSize = compact ? "h-12 w-12" : "h-16 w-16";
  return (
    <div className={`flex items-start gap-3 w-full ${compact ? "mb-3" : "mb-4"}`}>
      {headshot && (
        <StoragePhoto
          path={headshot.storage_path}
          alt={`${name || "Member"} ${photoKindLabel(headshot.kind as ProfilePhotoKind).toLowerCase()}`}
          className={`${headSize} rounded-lg border border-slate-200 bg-slate-50 object-cover shrink-0`}
        />
      )}
      {logo && (
        <StoragePhoto
          path={logo.storage_path}
          alt={`${name || "Member"} ${photoKindLabel(logo.kind as ProfilePhotoKind).toLowerCase()}`}
          className={`${logoSize} rounded-lg border border-slate-200 bg-slate-50 object-contain shrink-0 ml-auto`}
        />
      )}
    </div>
  );
}
