"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import {
  blockedLanguageMessage,
  isBlockedLanguageError,
  isModerationWarningText,
  rejectIfBlocked,
} from "@/lib/moderation";
import ModerationWarning from "@/components/community/ModerationWarning";

const MAX_LEN = 150;

export default function ContactPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setErrorDetail(null);
    const trimmed = message.trim();
    if (trimmed.length === 0 || trimmed.length > MAX_LEN) {
      setStatus("err");
      setErrorDetail(`Message must be 1 to ${MAX_LEN} characters.`);
      return;
    }
    const blocked = rejectIfBlocked(trimmed);
    if (blocked) {
      setStatus("err");
      setErrorDetail(blocked);
      return;
    }
    try {
      const supabase = createClient();
      const { error } = await supabase.from("contact_messages").insert({
        email: email.trim(),
        message: trimmed,
      });
      if (error) {
        if (isBlockedLanguageError(error)) throw new Error(blockedLanguageMessage());
        throw error;
      }
      setStatus("ok");
      setMessage("");
      setEmail("");
    } catch (err: unknown) {
      setStatus("err");
      setErrorDetail(
        err instanceof Error ? err.message : "Could not send. If this persists, run contact SQL in Supabase."
      );
    }
  }

  return (
    <main className="pt-32 pb-16 px-4 min-h-screen">
      <div className="max-w-lg mx-auto surface-card p-8 sm:p-10">
        <h1 className="gold-3d-solid text-3xl font-bold mb-2">Contact us</h1>
        <p className="text-slate-600 text-sm mb-6">
          Your note is delivered to the <strong className="text-cloud-dusk">admin dashboard</strong> with
          your email so we can reply. Concern or question: keep it brief ({MAX_LEN} characters max).
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="contact-email" className="block text-sm font-medium text-cloud-dusk mb-1">
              Email
            </label>
            <input
              id="contact-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500 bg-white"
            />
          </div>
          <div>
            <label htmlFor="contact-msg" className="block text-sm font-medium text-cloud-dusk mb-1">
              Your concern ({message.length}/{MAX_LEN})
            </label>
            <textarea
              id="contact-msg"
              required
              maxLength={MAX_LEN}
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help?"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-gold-500 bg-white resize-none"
            />
          </div>
          {status === "ok" && (
            <p className="text-gold-700 text-sm font-medium">Thanks. Admins have your message.</p>
          )}
          {status === "err" && errorDetail && (
            isModerationWarningText(errorDetail) ? (
              <ModerationWarning message={errorDetail} />
            ) : (
              <p className="text-red-600 text-sm">{errorDetail}</p>
            )
          )}
          <button
            type="submit"
            disabled={status === "sending"}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-white font-semibold hover:from-gold-400 hover:to-gold-500 disabled:opacity-60 shadow-md shadow-gold-900/15"
          >
            {status === "sending" ? "Sending…" : "Send to admin"}
          </button>
        </form>
        <p className="text-slate-500 text-xs mt-6">
          <Link href="/privacy" className="text-gold-800 hover:underline font-medium">
            Privacy policy
          </Link>
        </p>
      </div>
    </main>
  );
}
