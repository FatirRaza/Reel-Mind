"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { PLANS, formatDuration, PlanId } from "@/lib/plans";
import { createClient } from "@/lib/supabase/client";

interface VideoRow {
  id: string;
  prompt: string;
  duration_seconds: number;
  status: "processing" | "completed" | "failed";
  video_url: string | null;
  thumbnail_url: string | null;
  created_at: string;
}

export default function DashboardClient({
  email,
  plan,
  videos: initialVideos,
  usedToday,
}: {
  email: string;
  plan: PlanId;
  videos: VideoRow[];
  usedToday: number;
}) {
  const router = useRouter();
  const supabase = createClient();
  const planDef = PLANS[plan];

  const [prompt, setPrompt] = useState("");
  const [minutes, setMinutes] = useState(1);
  const [videos, setVideos] = useState<VideoRow[]>(initialVideos);
  const [used, setUsed] = useState(usedToday);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [upgrading, setUpgrading] = useState(false);

  const remaining =
    planDef.maxVideosPerDay === null ? null : Math.max(planDef.maxVideosPerDay - used, 0);
  const atLimit = remaining !== null && remaining <= 0;
  const maxMinutes = Math.floor(planDef.maxDurationSeconds / 60);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (prompt.trim().length < 5) {
      setError("Describe the scene in a bit more detail.");
      return;
    }

    setGenerating(true);
    try {
      const res = await fetch("/api/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, durationSeconds: minutes * 60 }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }

      setVideos((prev) => [data.video, ...prev]);
      setUsed((u) => u + 1);
      setPrompt("");
    } catch {
      setError("Network error — try again.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleUpgrade() {
    setUpgrading(true);
    try {
      const res = await fetch("/api/create-checkout-session", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error ?? "Could not start checkout.");
        setUpgrading(false);
      }
    } catch {
      setError("Network error — try again.");
      setUpgrading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <Navbar />
      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl">Your studio</h1>
            <p className="mt-1 text-sm text-muted">{email}</p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`rounded-full border px-3 py-1.5 font-mono text-xs uppercase tracking-widest ${
                plan === "premium"
                  ? "border-accent text-accent"
                  : "border-edge text-muted"
              }`}
            >
              {planDef.name} plan
            </span>
            {plan === "free" && (
              <button
                onClick={handleUpgrade}
                disabled={upgrading}
                className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white transition hover:bg-accent2 disabled:opacity-60"
              >
                {upgrading ? "Redirecting…" : "Upgrade — $20/mo"}
              </button>
            )}
            <button
              onClick={handleLogout}
              className="text-sm text-muted transition hover:text-ink"
            >
              Log out
            </button>
          </div>
        </div>

        {/* Usage meter */}
        <div className="mt-8 rounded-lg border border-edge bg-surface px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-muted">
            <span>
              Up to {maxMinutes} min per render
              {planDef.maxVideosPerDay !== null && ` · ${remaining} of ${planDef.maxVideosPerDay} renders left today`}
              {planDef.maxVideosPerDay === null && " · unlimited renders"}
            </span>
          </div>
        </div>

        {/* Generate form */}
        <form
          onSubmit={handleGenerate}
          className="mt-6 rounded-xl border border-edge bg-surface p-6"
        >
          <label className="mb-2 block font-mono text-xs uppercase tracking-widest text-muted">
            Scene description
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            placeholder="A lighthouse keeper watches a storm roll in over a quiet coast..."
            className="w-full resize-none rounded-lg border border-edge bg-surface2 px-4 py-3 text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none"
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <label className="font-mono text-xs uppercase tracking-widest text-muted">
                Length
              </label>
              <input
                type="range"
                min={1}
                max={maxMinutes}
                value={Math.min(minutes, maxMinutes)}
                onChange={(e) => setMinutes(Number(e.target.value))}
                className="w-40 accent-accent"
              />
              <span className="font-mono text-sm">
                {formatDuration(Math.min(minutes, maxMinutes) * 60)}
              </span>
            </div>

            <button
              type="submit"
              disabled={generating || atLimit}
              className="rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-base transition hover:bg-warm disabled:cursor-not-allowed disabled:opacity-50"
            >
              {generating ? "Rendering…" : atLimit ? "Daily limit reached" : "Generate video"}
            </button>
          </div>

          {atLimit && (
            <p className="mt-3 text-sm text-warm">
              You've used today's free renders.{" "}
              <button
                type="button"
                onClick={handleUpgrade}
                className="underline underline-offset-4"
              >
                Upgrade to Premium
              </button>{" "}
              for unlimited generations.
            </p>
          )}
          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
        </form>

        {/* Video history */}
        <div className="mt-12">
          <h2 className="font-display text-xl">Your renders</h2>
          {videos.length === 0 ? (
            <p className="mt-4 text-sm text-muted">
              Nothing shot yet — generate your first video above.
            </p>
          ) : (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((v) => (
                <div
                  key={v.id}
                  className="overflow-hidden rounded-lg border border-edge bg-surface"
                >
                  <div className="aspect-video bg-surface2">
                    {v.status === "completed" && v.video_url ? (
                      <video
                        src={v.video_url}
                        poster={v.thumbnail_url ?? undefined}
                        controls
                        className="h-full w-full object-cover"
                      />
                    ) : v.status === "processing" ? (
                      <div className="flex h-full items-center justify-center font-mono text-xs text-muted">
                        Rendering…
                      </div>
                    ) : (
                      <div className="flex h-full items-center justify-center font-mono text-xs text-red-400">
                        Render failed
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="line-clamp-2 text-sm text-ink">{v.prompt}</p>
                    <p className="mt-2 font-mono text-xs text-muted">
                      {formatDuration(v.duration_seconds)} ·{" "}
                      {new Date(v.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
