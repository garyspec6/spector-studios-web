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

export type PixelCrop = { x: number; y: number; width: number; height: number };

export const PROFILE_PHOTO_OUTPUT_EDGE: Record<ProfilePhotoKind, number> = {
  headshot: 1200,
  company_logo: 1600,
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not read that image."));
    image.src = src;
  });
}

export async function cropProfilePhotoFile(
  sourceUrl: string,
  crop: PixelCrop,
  kind: ProfilePhotoKind
): Promise<File> {
  const image = await loadImage(sourceUrl);
  const srcW = Math.max(1, Math.round(crop.width));
  const srcH = Math.max(1, Math.round(crop.height));
  const srcX = Math.min(Math.max(0, Math.round(crop.x)), Math.max(0, image.naturalWidth - 1));
  const srcY = Math.min(Math.max(0, Math.round(crop.y)), Math.max(0, image.naturalHeight - 1));
  const drawW = Math.min(srcW, image.naturalWidth - srcX);
  const drawH = Math.min(srcH, image.naturalHeight - srcY);
  const maxEdge = PROFILE_PHOTO_OUTPUT_EDGE[kind];
  const scale = Math.min(1, maxEdge / Math.max(drawW, drawH));
  const outW = Math.max(32, Math.round(drawW * scale));
  const outH = Math.max(32, Math.round(drawH * scale));
  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not crop that image.");
  if (kind === "headshot") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, outW, outH);
  } else {
    ctx.clearRect(0, 0, outW, outH);
  }
  ctx.drawImage(image, srcX, srcY, drawW, drawH, 0, 0, outW, outH);
  const mime = kind === "company_logo" ? "image/png" : "image/jpeg";
  const ext = kind === "company_logo" ? "png" : "jpg";
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (!result) reject(new Error("Could not crop that image."));
      else resolve(result);
    }, mime, 0.92);
  });
  if (blob.size > PROFILE_PHOTO_MAX_BYTES) {
    throw new Error("That crop is still too large. Zoom in a bit and try again.");
  }
  return new File([blob], `profile-${kind}.${ext}`, { type: mime });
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

export type PublicPhoto = Pick<ProfileImageRow, "kind" | "storage_path"> & {
  id?: string;
  created_at?: string;
  profile_id?: string;
};

export function photoCacheKey(row: {
  id?: string | null;
  created_at?: string | null;
  storage_path: string;
}): string {
  return [row.id, row.created_at, row.storage_path].filter(Boolean).join(":");
}

export function withCacheBust(url: string, version: string): string {
  try {
    const parsed = new URL(url);
    parsed.searchParams.set("v", version);
    return parsed.toString();
  } catch {
    return `${url}${url.includes("?") ? "&" : "?"}v=${encodeURIComponent(version)}`;
  }
}

export function latestPublicPhotos(
  rows: Array<Pick<ProfileImageRow, "kind" | "storage_path"> & { id?: string; created_at?: string; status?: string }>
): PublicPhoto[] {
  const approved = rows.filter((row) => !row.status || row.status === "approved");
  const sorted = [...approved].sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
  const picked: Partial<Record<ProfilePhotoKind, PublicPhoto>> = {};
  for (const row of sorted) {
    if (row.kind !== "headshot" && row.kind !== "company_logo") continue;
    if (!row.storage_path || picked[row.kind]) continue;
    picked[row.kind] = {
      id: row.id,
      kind: row.kind,
      storage_path: row.storage_path,
      created_at: row.created_at,
    };
  }
  return [picked.headshot, picked.company_logo].filter((row): row is PublicPhoto => Boolean(row));
}

export function groupLatestPublicPhotos(
  rows: Array<PublicPhoto & { profile_id: string }>
): Record<string, PublicPhoto[]> {
  const grouped: Record<string, PublicPhoto[]> = {};
  for (const row of rows) {
    (grouped[row.profile_id] ||= []).push(row);
  }
  const latest: Record<string, PublicPhoto[]> = {};
  for (const [id, list] of Object.entries(grouped)) {
    latest[id] = latestPublicPhotos(list);
  }
  return latest;
}
