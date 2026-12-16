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
  const approved = photos.filter((row) => row.storage_path);
  if (!approved.length) return null;
  const size = compact ? "h-16 w-16" : "h-24 w-24";
  return (
    <div className={`flex gap-3 ${compact ? "mb-3" : "mb-4"}`}>
      {approved.map((row) => (
        <StoragePhoto
          key={`${row.kind}-${row.storage_path}`}
          path={row.storage_path}
          alt={`${name || "Member"} ${photoKindLabel(row.kind as ProfilePhotoKind).toLowerCase()}`}
          className={`${size} rounded-lg border border-slate-200 bg-slate-50 ${
            row.kind === "company_logo" ? "object-contain" : "object-cover"
          }`}
        />
      ))}
    </div>
  );
}
