"use client";

import { useState } from "react";

export default function ConfirmDialog({
  title,
  body,
  confirmLabel,
  tone = "danger",
  reasonLabel,
  matchText,
  matchHint,
  busy,
  onConfirm,
  onClose,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  tone?: "danger" | "gold";
  reasonLabel?: string;
  matchText?: string;
  matchHint?: string;
  busy?: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("");
  const [match, setMatch] = useState("");
  const matchOk = !matchText || match.trim() === matchText;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/40">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
      >
        <h2 id="confirm-title" className="text-lg font-semibold text-slate-800">
          {title}
        </h2>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">{body}</p>
        {reasonLabel && (
          <label className="block text-sm mt-4">
            <span className="font-medium text-slate-700">{reasonLabel}</span>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
        )}
        {matchText && (
          <label className="block text-sm mt-4">
            <span className="font-medium text-slate-700">{matchHint || `Type ${matchText} to confirm`}</span>
            <input
              value={match}
              onChange={(e) => setMatch(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy || !matchOk}
            onClick={() => onConfirm(reason.trim())}
            className={
              tone === "gold"
                ? "px-4 py-2 rounded-lg bg-gold-600 text-white text-sm font-medium hover:bg-gold-700 disabled:opacity-60"
                : "px-4 py-2 rounded-lg bg-red-700 text-white text-sm font-medium hover:bg-red-800 disabled:opacity-60"
            }
          >
            {busy ? "..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
