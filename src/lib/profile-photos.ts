export const PROFILE_PHOTO_BUCKET = "profile-photos";
export const PROFILE_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const PROFILE_PHOTO_MAX_EDGE = 4096;
export const PROFILE_PHOTO_ACCEPT = ".jpg,.jpeg,.png,.webp";
export const PROFILE_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type ProfilePhotoKind = "headshot" | "company_logo";
export type ProfilePhotoStatus = "pending" | "approved" | "rejected" | "replaced";

export type ProfileImageRow = {
  id: string;
  profile_id: string;
  kind: ProfilePhotoKind;
  storage_path: string;
  status: ProfilePhotoStatus;
  rejection_reason?: string | null;
  created_at: string;
};

export const PROFILE_PHOTO_KINDS: { value: ProfilePhotoKind; label: string; hint: string }[] = [
  {
    value: "headshot",
    label: "Headshot",
    hint: "A clear photo of you. It stays hidden until an admin approves it.",
  },
  {
    value: "company_logo",
    label: "Company logo",
    hint: "Your company or brand mark. It stays hidden until an admin approves it.",
  },
];

export function photoKindLabel(kind: string): string {
  return PROFILE_PHOTO_KINDS.find((item) => item.value === kind)?.label || kind;
}

export function photoStatusCopy(status: ProfilePhotoStatus, reason?: string | null): string {
  if (status === "pending") return "Waiting for admin review. Not on your public profile yet.";
  if (status === "approved") return "Live on your public profile.";
  if (status === "rejected") {
    const note = reason?.trim();
    return note ? `Not approved. ${note}` : "Not approved. You can upload a new photo.";
  }
  return "Replaced by a newer upload.";
}

function extensionFor(file: File): string | null {
  const fromName = (file.name.split(".").pop() || "").toLowerCase();
  if (fromName === "jpg" || fromName === "jpeg" || fromName === "png" || fromName === "webp") return fromName === "jpeg" ? "jpg" : fromName;
  if (file.type === "image/jpeg") return "jpg";
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  return null;
}

export function validateProfilePhoto(file: File): string | null {
  if (file.size > PROFILE_PHOTO_MAX_BYTES) return "Photos must be 5 MB or smaller.";
  const typeOk = (PROFILE_PHOTO_TYPES as readonly string[]).includes(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
  if (!typeOk) return "Upload a JPG, PNG, or WebP photo.";
  if (!extensionFor(file)) return "Upload a JPG, PNG, or WebP photo.";
  return null;
}

export async function readImageSize(file: File): Promise<{ width: number; height: number }> {
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not read that image."));
      el.src = url;
    });
    return { width: image.naturalWidth, height: image.naturalHeight };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function assertProfilePhoto(file: File): Promise<string> {
  const typeError = validateProfilePhoto(file);
  if (typeError) throw new Error(typeError);
  const { width, height } = await readImageSize(file);
  if (width < 32 || height < 32) throw new Error("That image is too small.");
  if (width > PROFILE_PHOTO_MAX_EDGE || height > PROFILE_PHOTO_MAX_EDGE) {
    throw new Error("Photos must be 4096 pixels or smaller on each side.");
  }
  const ext = extensionFor(file);
  if (!ext) throw new Error("Upload a JPG, PNG, or WebP photo.");
  return ext;
}

export function latestByKind(rows: ProfileImageRow[]): Record<ProfilePhotoKind, ProfileImageRow | undefined> {
  const sorted = [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return {
    headshot: sorted.find((row) => row.kind === "headshot" && row.status !== "replaced"),
    company_logo: sorted.find((row) => row.kind === "company_logo" && row.status !== "replaced"),
  };
}

export function approvedByKind(rows: ProfileImageRow[]): Record<ProfilePhotoKind, ProfileImageRow | undefined> {
  const sorted = [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return {
    headshot: sorted.find((row) => row.kind === "headshot" && row.status === "approved"),
    company_logo: sorted.find((row) => row.kind === "company_logo" && row.status === "approved"),
  };
}
