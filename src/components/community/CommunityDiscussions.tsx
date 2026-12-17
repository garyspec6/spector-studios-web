"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import AdminDeletePostButton from "@/components/community/AdminDeletePostButton";
import ModerationWarning from "@/components/community/ModerationWarning";

type Post = {
  id: string;
  author_id: string | null;
  author_email: string | null;
  body: string;
  created_at: string;
};

export default function CommunityDiscussions() {
  const { user, loading, isAdmin } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadPosts() {
    const res = await fetch("/api/community/posts");
    const json = (await res.json()) as { posts?: Post[] };
    setPosts(json.posts || []);
  }

  useEffect(() => {
    void loadPosts();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSending(true);
    try {
      const res = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const json = (await res.json()) as { error?: string; message?: string; status?: string };
      if (!res.ok) throw new Error(json.error || "Could not post");
      setBody("");
      setNotice(json.message || "Posted.");
      if (json.status === "published") await loadPosts();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not post");
    } finally {
      setSending(false);
    }
  }

  return (
    <section>
      <h2 className="text-xl font-semibold text-slate-800 mb-3">Discussions</h2>
      <p className="text-slate-600 mb-6">
        Longer-form threads on craft, career paths, and production questions.
      </p>

      {loading ? (
        <p className="text-slate-500 text-sm mb-6">Loading…</p>
      ) : user ? (
        <form onSubmit={handleSubmit} className="mb-8 space-y-3">
          <label htmlFor="discussion-body" className="block text-sm font-medium text-slate-700">
            Start a thread
          </label>
          <textarea
            id="discussion-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            maxLength={2000}
            required
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
            placeholder="Ask about set work, training, crew roles, or a production question."
          />
          <button
            type="submit"
            disabled={sending || !body.trim()}
            className="px-4 py-2 rounded-lg bg-gold-500 text-white text-sm font-semibold hover:bg-gold-600 disabled:opacity-60"
          >
            {sending ? "Posting…" : "Post"}
          </button>
          {notice && <p className="text-sm text-cloud-dusk">{notice}</p>}
          {error && <ModerationWarning message={error} />}
        </form>
      ) : (
        <p className="text-sm text-slate-600 mb-8">
          <Link href="/login" className="text-gold-700 font-medium hover:underline">
            Log in
          </Link>{" "}
          to post in discussions.
        </p>
      )}

      {posts.length === 0 ? (
        <p className="text-slate-500 text-sm">No public threads yet.</p>
      ) : (
        <ul className="space-y-4">
          {posts.map((post) => (
            <li key={post.id} className="border border-slate-100 rounded-lg p-4 bg-slate-50/60">
              <p className="text-slate-800 text-sm whitespace-pre-wrap">{post.body}</p>
              <p className="text-xs text-slate-400 mt-2">
                {post.author_email ? post.author_email.split("@")[0] : "Member"} ·{" "}
                {new Date(post.created_at).toLocaleString()}
              </p>
              {(isAdmin || (user && post.author_id && post.author_id === user.id)) && (
                <AdminDeletePostButton
                  postId={post.id}
                  ownPost={!isAdmin}
                  onDeleted={() => setPosts((current) => current.filter((row) => row.id !== post.id))}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
