"use client";

import { useEffect, useMemo, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import {
  cropProfilePhotoFile,
  photoKindLabel,
  type PixelCrop,
  type ProfilePhotoKind,
} from "@/lib/profile-photos";

type LogoFrame = "original" | "square" | "wide";

export default function PhotoCropDialog({
  kind,
  imageUrl,
  busy,
  onCancel,
  onConfirm,
}: {
  kind: ProfilePhotoKind;
  imageUrl: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: (file: File) => void;
}) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pixels, setPixels] = useState<PixelCrop | null>(null);
  const [naturalAspect, setNaturalAspect] = useState(1);
  const [logoFrame, setLogoFrame] = useState<LogoFrame>("square");
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      if (image.naturalWidth && image.naturalHeight) {
        setNaturalAspect(image.naturalWidth / image.naturalHeight);
      }
    };
    image.src = imageUrl;
  }, [imageUrl]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy && !working) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [busy, working, onCancel]);

  const aspect = useMemo(() => {
    if (kind === "headshot") return 1;
    if (logoFrame === "square") return 1;
    if (logoFrame === "wide") return 2;
    return naturalAspect || 1;
  }, [kind, logoFrame, naturalAspect]);

  function setFrame(next: LogoFrame) {
    setLogoFrame(next);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
  }

  async function useCrop() {
    if (!pixels || busy || working) return;
    setWorking(true);
    setError(null);
    try {
      const file = await cropProfilePhotoFile(imageUrl, pixels, kind);
      onConfirm(file);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not crop that photo.");
      setWorking(false);
    }
  }

  const locked = busy || working;

  return (
    <div className="fixed inset-0 z-[80] flex flex-col bg-white sm:bg-slate-900/40 sm:p-4 sm:items-center sm:justify-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="photo-crop-title"
        className="flex flex-col w-full h-full sm:h-[min(92vh,740px)] sm:max-w-lg sm:rounded-xl sm:border sm:border-slate-200 bg-white sm:shadow-xl overflow-hidden"
      >
        <div className="px-4 pt-4 pb-2">
          <h2 id="photo-crop-title" className="text-lg font-semibold text-slate-800">
            Adjust {photoKindLabel(kind).toLowerCase()}
          </h2>
          <p className="text-sm text-slate-600 mt-1 leading-relaxed">
            {kind === "headshot"
              ? "Drag to pan. Use the slider or pinch to zoom. The crop is square so it fits the directory."
              : "Square is the default so it fits the directory. You can also pick original or wide, then drag to pan and zoom."}
          </p>
        </div>

        <div className="relative flex-1 min-h-[280px] bg-slate-900">
          <Cropper
            image={imageUrl}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            objectFit="contain"
            showGrid
            minZoom={1}
            maxZoom={4}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_area: Area, croppedPixels: Area) => setPixels(croppedPixels)}
          />
        </div>

        <div className="p-4 space-y-3">
          {kind === "company_logo" && (
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "square", label: "Square" },
                  { id: "original", label: "Original" },
                  { id: "wide", label: "Wide" },
                ] as const
              ).map((frame) => (
                <button
                  key={frame.id}
                  type="button"
                  onClick={() => setFrame(frame.id)}
                  disabled={locked}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                    logoFrame === frame.id
                      ? "bg-gold-500 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  } disabled:opacity-60`}
                >
                  {frame.label}
                </button>
              ))}
            </div>
          )}
          <label className="block text-sm text-slate-700">
            <span className="font-medium">Zoom</span>
            <input
              type="range"
              min={1}
              max={4}
              step={0.01}
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
              disabled={locked}
              className="mt-1 w-full accent-gold-600"
            />
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={locked}
              className="px-4 py-3 sm:py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void useCrop()}
              disabled={locked || !pixels}
              className="px-4 py-3 sm:py-2 rounded-lg bg-gold-600 text-white text-sm font-medium hover:bg-gold-700 disabled:opacity-60"
            >
              {working ? "Cropping..." : "Use this photo"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
