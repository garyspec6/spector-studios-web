import type { SupabaseClient } from "@supabase/supabase-js";
import { isSetupGap } from "@/lib/supabase/missing";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";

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
  reviewed_at?: string | null;
};

export const PROFILE_PHOTO_KINDS: { value: ProfilePhotoKind; label: string; hint: string }[] = [
  {
    value: "headshot",
    label: "Headshot",
    hint: "A clear photo of you. It stays hidden until an admin approves it.",
  },
  {
    value: "company_logo",
    label: "Company Logo",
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

function photoRecency(row: { reviewed_at?: string | null; created_at?: string | null; id?: string | null }): string {
  return `${row.reviewed_at || ""}\t${row.created_at || ""}\t${row.id || ""}`;
}

export function latestByKind(rows: ProfileImageRow[]): Record<ProfilePhotoKind, ProfileImageRow | undefined> {
  const sorted = [...rows].sort((a, b) => photoRecency(b).localeCompare(photoRecency(a)));
  return {
    headshot: sorted.find((row) => row.kind === "headshot" && row.status !== "replaced"),
    company_logo: sorted.find((row) => row.kind === "company_logo" && row.status !== "replaced"),
  };
}

export function approvedByKind(rows: ProfileImageRow[]): Record<ProfilePhotoKind, ProfileImageRow | undefined> {
  const sorted = [...rows].sort((a, b) => photoRecency(b).localeCompare(photoRecency(a)));
  return {
    headshot: sorted.find((row) => row.kind === "headshot" && row.status === "approved"),
    company_logo: sorted.find((row) => row.kind === "company_logo" && row.status === "approved"),
  };
}

export type PublicPhoto = Pick<ProfileImageRow, "kind" | "storage_path"> & {
  id?: string;
  created_at?: string;
  reviewed_at?: string | null;
  profile_id?: string;
};

export function photoCacheKey(row: {
  id?: string | null;
  created_at?: string | null;
  reviewed_at?: string | null;
  storage_path: string;
}): string {
  return [row.id, row.reviewed_at, row.created_at, row.storage_path].filter(Boolean).join(":");
}

export function latestPublicPhotos(
  rows: Array<
    Pick<ProfileImageRow, "kind" | "storage_path"> & {
      id?: string;
      created_at?: string;
      reviewed_at?: string | null;
      status?: string;
      profile_id?: string;
    }
  >
): PublicPhoto[] {
  const approved = rows.filter((row) => !row.status || row.status === "approved");
  const sorted = [...approved].sort((a, b) => photoRecency(b).localeCompare(photoRecency(a)));
  const picked: Partial<Record<ProfilePhotoKind, PublicPhoto>> = {};
  for (const row of sorted) {
    if (row.kind !== "headshot" && row.kind !== "company_logo") continue;
    if (!row.storage_path || picked[row.kind]) continue;
    picked[row.kind] = {
      id: row.id,
      kind: row.kind,
      storage_path: row.storage_path,
      created_at: row.created_at,
      reviewed_at: row.reviewed_at,
      profile_id: row.profile_id,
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

type DirectoryPhotoRow = PublicPhoto & { profile_id: string };

function asDirectoryRows(rows: unknown): DirectoryPhotoRow[] {
  if (!Array.isArray(rows)) return [];
  return (rows as DirectoryPhotoRow[]).filter(
    (row) =>
      Boolean(row?.profile_id) &&
      Boolean(row?.storage_path) &&
      (row.kind === "headshot" || row.kind === "company_logo")
  );
}

async function fetchApprovedPhotosNoStore(profileId?: string): Promise<DirectoryPhotoRow[]> {
  const base = supabaseUrl();
  const key = supabaseAnonKey();
  if (!base || !key) return [];
  const params = new URLSearchParams();
  params.set("select", "id,profile_id,kind,storage_path,created_at,reviewed_at");
  params.set("status", "eq.approved");
  params.set("order", "created_at.desc");
  if (profileId) params.set("profile_id", `eq.${profileId}`);
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: "application/json",
    "Cache-Control": "no-cache",
    Pragma: "no-cache",
  };
  let res = await fetch(`${base}/rest/v1/profile_images?${params.toString()}`, {
    method: "GET",
    cache: "no-store",
    headers,
  });
  if (!res.ok) {
    params.set("select", "id,profile_id,kind,storage_path,created_at");
    res = await fetch(`${base}/rest/v1/profile_images?${params.toString()}`, {
      method: "GET",
      cache: "no-store",
      headers,
    });
  }
  if (!res.ok) return [];
  return asDirectoryRows(await res.json());
}

export async function loadDirectoryPhotoRows(
  supabase: SupabaseClient,
  profileId?: string
): Promise<DirectoryPhotoRow[]> {
  const rpc = await supabase.rpc("get_directory_photos", { p_profile_id: profileId ?? null });
  if (!rpc.error) return asDirectoryRows(rpc.data);
  if (!isSetupGap(rpc.error)) {
    console.warn("[directory] profile photos", rpc.error.message);
    return [];
  }
  return fetchApprovedPhotosNoStore(profileId);
}

export async function loadDirectoryPhotosByProfile(
  supabase: SupabaseClient
): Promise<Record<string, PublicPhoto[]>> {
  return groupLatestPublicPhotos(await loadDirectoryPhotoRows(supabase));
}

export async function loadDirectoryPhotosForProfile(
  supabase: SupabaseClient,
  profileId: string
): Promise<PublicPhoto[]> {
  return latestPublicPhotos(await loadDirectoryPhotoRows(supabase, profileId));
}
