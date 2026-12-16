"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSetupGap } from "@/lib/supabase/missing";
import {
  PROFILE_PHOTO_ACCEPT,
  PROFILE_PHOTO_BUCKET,
  PROFILE_PHOTO_KINDS,
  assertProfilePhoto,
  latestByKind,
  photoStatusCopy,
  type ProfileImageRow,
  type ProfilePhotoKind,
} from "@/lib/profile-photos";
import StoragePhoto from "@/components/profile/StoragePhoto";
import PhotoCropDialog from "@/components/profile/PhotoCropDialog";

export default function ProfilePhotoFields({ userId }: { userId: string }) {
  const [rows, setRows] = useState<ProfileImageRow[]>([]);
  const [setupRequired, setSetupRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busyKind, setBusyKind] = useState<ProfilePhotoKind | null>(null);
  const [previews, setPreviews] = useState<Partial<Record<ProfilePhotoKind, string>>>({});
  const [crop, setCrop] = useState<{ kind: ProfilePhotoKind; url: string } | null>(null);
  const [openingKind, setOpeningKind] = useState<ProfilePhotoKind | null>(null);
  const objectUrls = useRef<string[]>([]);

  async function load() {
    const supabase = createClient();
    const { data, error: loadError } = await supabase
      .from("profile_images")
      .select("id, profile_id, kind, storage_path, status, rejection_reason, created_at")
      .eq("profile_id", userId)
      .order("created_at", { ascending: false });
    if (loadError) {
      if (isSetupGap(loadError)) {
        setSetupRequired(true);
        return;
      }
      setError(loadError.message);
      return;
    }
    setSetupRequired(false);
    setRows((data || []) as ProfileImageRow[]);
  }

  useEffect(() => {
    void load();
    return () => {
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  function openCrop(kind: ProfilePhotoKind, url: string) {
    setCrop({ kind, url });
  }

  async function onFile(kind: ProfilePhotoKind, file: File | null) {
    if (!file) return;
    setError(null);
    setMessage(null);
    try {
      await assertProfilePhoto(file);
      const url = URL.createObjectURL(file);
      objectUrls.current.push(url);
      openCrop(kind, url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not read that photo.");
    }
  }

  async function adjustExisting(kind: ProfilePhotoKind, path: string | null, previewUrl?: string) {
    if (!path && previewUrl) {
      setError(null);
      setMessage(null);
      openCrop(kind, previewUrl);
      return;
    }
    if (!path) return;
    setError(null);
    setMessage(null);
    setOpeningKind(kind);
    try {
      const supabase = createClient();
      const { data, error: downloadError } = await supabase.storage.from(PROFILE_PHOTO_BUCKET).download(path);
      if (downloadError) {
        if (isSetupGap(downloadError) || /bucket|not found/i.test(downloadError.message)) {
          throw new Error(
            "Profile photos are setting up. Run profile-photos-setup.sql in the Supabase SQL Editor, then refresh."
          );
        }
        throw new Error(downloadError.message);
      }
      const url = URL.createObjectURL(data);
      objectUrls.current.push(url);
      openCrop(kind, url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not open that photo.");
    } finally {
      setOpeningKind(null);
    }
  }

  async function uploadCropped(kind: ProfilePhotoKind, file: File) {
    setCrop(null);
    setBusyKind(kind);
    setError(null);
    setMessage(null);
    const local = URL.createObjectURL(file);
    objectUrls.current.push(local);
    setPreviews((current) => ({ ...current, [kind]: local }));
    try {
      const ext = await assertProfilePhoto(file);
      const supabase = createClient();
      const path = `${userId}/${kind}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from(PROFILE_PHOTO_BUCKET).upload(path, file, {
        contentType: file.type || undefined,
        cacheControl: "0",
        upsert: false,
      });
      if (uploadError) {
        if (isSetupGap(uploadError) || /bucket|not found/i.test(uploadError.message)) {
          throw new Error(
            "Profile photos are setting up. Run profile-photos-setup.sql in the Supabase SQL Editor, then refresh."
          );
        }
        throw new Error(uploadError.message);
      }
      const { data, error: rpcError } = await supabase.rpc("submit_profile_image", {
        p_kind: kind,
        p_path: path,
      });
      if (rpcError) {
        if (isSetupGap(rpcError)) {
          throw new Error(
            "Profile photos are setting up. Run profile-photos-setup.sql in the Supabase SQL Editor, then refresh."
          );
        }
        throw rpcError;
      }
      const result = data as { success?: boolean; error?: string };
      if (!result?.success) throw new Error(result?.error || "Could not save that photo.");
      setMessage("Sent for review. It will replace the live photo after an admin approves it.");
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not upload that photo.");
    } finally {
      setBusyKind(null);
    }
  }

  const latest = latestByKind(rows);

  return (
    <fieldset className="rounded-lg border border-slate-200 bg-slate-50/80 p-4 space-y-4">
      <legend className="text-sm font-medium text-slate-800 px-1">Profile photos</legend>
      <p className="text-xs text-slate-500 leading-relaxed">
        Upload a headshot, a company logo, or both. Crop to a square before the first upload, and use
        Adjust crop later to reframe a photo that is already on your profile. Logos can also use
        original or wide. JPG, PNG, or WebP. 5 MB or smaller, and no more than 4096 pixels on a side.
        A new crop is sent for admin review before it appears in the directory.
      </p>
      {setupRequired ? (
        <p className="text-sm text-slate-600">
          Setting up. Run profile-photos-setup.sql in the Supabase SQL Editor, then refresh.
        </p>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          {PROFILE_PHOTO_KINDS.map((slot) => {
            const current = latest[slot.value];
            const preview = previews[slot.value];
            const contain = slot.value === "company_logo";
            return (
              <div
                key={slot.value}
                className={`rounded-lg border border-slate-200 bg-white p-3 sm:max-w-sm sm:w-full ${
                  slot.value === "company_logo" ? "sm:ml-auto" : ""
                }`}
              >
                <p className="text-sm font-medium text-slate-800">{slot.label}</p>
                <p className="text-xs text-slate-500 mt-1">{slot.hint}</p>
                <div className="mt-3 flex items-center gap-3">
                  {preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={preview}
                      alt=""
                      className={`h-20 w-20 rounded-lg border border-slate-200 bg-slate-50 ${
                        contain ? "object-contain" : "object-cover"
                      }`}
                    />
                  ) : current ? (
                    <StoragePhoto
                      path={current.storage_path}
                      version={`${current.id}:${current.created_at}`}
                      alt=""
                      className={`h-20 w-20 rounded-lg border border-slate-200 bg-slate-50 ${
                        contain ? "object-contain" : "object-cover"
                      }`}
                    />
                  ) : (
                    <div className="h-20 w-20 rounded-lg bg-slate-100 border border-slate-200" aria-hidden />
                  )}
                  <div className="flex flex-col items-start gap-2">
                    <label className="text-sm font-medium text-gold-800 cursor-pointer">
                      <span className="underline">
                        {busyKind === slot.value ? "Uploading..." : current || preview ? "Replace file" : "Choose file"}
                      </span>
                      <input
                        type="file"
                        accept={PROFILE_PHOTO_ACCEPT}
                        className="sr-only"
                        disabled={!!busyKind || !!crop || !!openingKind}
                        onChange={(event) => {
                          const file = event.target.files?.[0] || null;
                          event.target.value = "";
                          void onFile(slot.value, file);
                        }}
                      />
                    </label>
                    {(preview || current) && (
                      <button
                        type="button"
                        disabled={!!busyKind || !!crop || !!openingKind}
                        onClick={() =>
                          void adjustExisting(slot.value, current?.storage_path || null, preview)
                        }
                        className="text-sm font-medium text-gold-800 underline disabled:opacity-60"
                      >
                        {openingKind === slot.value ? "Opening..." : "Adjust crop"}
                      </button>
                    )}
                  </div>
                </div>
                {current && (
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {photoStatusCopy(current.status, current.rejection_reason)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {message && <p className="text-sm text-gold-800">{message}</p>}
      {crop && (
        <PhotoCropDialog
          kind={crop.kind}
          imageUrl={crop.url}
          busy={!!busyKind}
          onCancel={() => setCrop(null)}
          onConfirm={(file) => void uploadCropped(crop.kind, file)}
        />
      )}
    </fieldset>
  );
}
