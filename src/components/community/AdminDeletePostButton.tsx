"use client";

import { useState } from "react";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { adminDeleteCommunityPost } from "@/lib/community-admin";

export default function AdminDeletePostButton({
  postId,
  onDeleted,
  ownPost = false,
}: {
  postId: string;
  onDeleted: () => void;
  ownPost?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="mt-3">
      {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className="px-3 py-1.5 rounded-lg border border-red-200 text-red-800 text-sm font-medium hover:bg-red-50 disabled:opacity-60"
      >
        {ownPost ? "Delete" : "Delete post"}
      </button>
      {open && (
        <ConfirmDialog
          title={ownPost ? "Delete your post?" : "Delete this post?"}
          body={
            ownPost
              ? "This removes your post from discussions. It cannot be undone."
              : "This removes the post from discussions. Any replies to it are also removed. It cannot be undone."
          }
          confirmLabel="Delete post"
          busy={busy}
          onClose={() => setOpen(false)}
          onConfirm={() => {
            void (async () => {
              setBusy(true);
              setError(null);
              try {
                await adminDeleteCommunityPost(postId);
                setOpen(false);
                onDeleted();
              } catch (err: unknown) {
                setError(err instanceof Error ? err.message : "Could not delete that post.");
              } finally {
                setBusy(false);
              }
            })();
          }}
        />
      )}
    </div>
  );
}
