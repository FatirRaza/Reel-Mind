import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FilmStrip from "@/components/FilmStrip";
import { PLANS } from "@/lib/plans";

export default function HomePage() {
  return (
    <>
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden px-6 pb-20 pt-16 sm:pt-24">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-edge bg-surface px-3 py-1 font-mono text-xs uppercase tracking-widest text-muted animate-rise">
            <span className="h-1.5 w-1.5 rounded-full bg-good" />
            Scene 1 · Take 1 · Rolling
          </div>

          <h1 className="text-balance font-display text-5xl font-medium leading-[1.05] tracking-tight sm:text-7xl animate-rise [animation-delay:80ms]">
            Type a script.
            <br />
            <span className="italic text-warm">Get a film.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-balance text-lg text-muted animate-rise [animation-delay:160ms]">
            Reelmind renders your written scenes into fully voiced, scored,
            shot-composed video — no camera, no crew, no editing timeline.
          </p>

          {/* Clapperboard-styled prompt input — signature element */}
          <div className="mx-auto mt-12 max-w-2xl animate-rise [animation-delay:240ms]">
            <div className="origin-bottom-left rounded-t-md border border-b-0 border-edge bg-surface2 px-5 py-2.5 text-left">
              <div
                className="h-3 w-full rounded-sm"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(-45deg, #F5F3EF 0 18px, #0D0D12 18px 36px)",
                }}
              />
            </div>
            <div className="rounded-b-lg border border-edge bg-surface p-5 text-left shadow-2xl shadow-black/40">
              <div className="mb-3 flex items-center justify-between font-mono text-xs text-muted">
                <span>PROD. REELMIND</span>
                <span>SCENE 01</span>
              </div>
              <textarea
                readOnly
                rows={3}
                placeholder="A lighthouse keeper watches a storm roll in over a quiet coast, warm lamplight against blue dusk..."
                className="w-full resize-none bg-transparent font-body text-base text-ink placeholder:text-muted/70 focus:outline-none"
              />
              <div className="mt-4 flex items-center justify-between border-t border-edge pt-4">
                <span className="font-mono text-xs text-muted">
                  Free plan · up to 3:00 · 3 renders / day
                </span>
                <Link
                  href="/signup"
                  className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:bg-accent2"
                >
                  Generate for free
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FilmStrip />

      {/* How it works */}
      <section id="how-it-works" className="px-6 py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-display text-3xl font-medium sm:text-4xl">
            From page to picture in three cuts
          </h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {[
              {
                label: "Write",
                title: "Describe the scene",
                body: "Write it like a script or just describe what should happen — setting, mood, action, dialogue.",
              },
              {
                label: "Render",
                title: "Reelmind shoots it",
                body: "Shot composition, motion, voice and score are generated together, scene by scene.",
              },
              {
                label: "Export",
                title: "Download your film",
                body: "Free renders top out at 3 minutes. Premium renders run up to 40 minutes at 1080p.",
              },
            ].map((step) => (
              <div
                key={step.title}
                className="rounded-lg border border-edge bg-surface p-6"
              >
                <span className="font-mono text-xs uppercase tracking-widest text-warm">
                  {step.label}
                </span>
                <h3 className="mt-3 font-display text-xl">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FilmStrip />

      {/* Pricing preview */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center font-display text-3xl font-medium sm:text-4xl">
            Two ways to roll
          </h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {Object.values(PLANS).map((plan) => (
              <div
                key={plan.id}
                className={`rounded-xl border p-8 ${
                  plan.id === "premium"
                    ? "border-accent bg-surface2"
                    : "border-edge bg-surface"
                }`}
              >
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-2xl">{plan.name}</h3>
                  <span className="font-mono text-2xl">
                    {plan.price}
                    <span className="text-sm text-muted">
                      {plan.id === "premium" ? "/mo" : ""}
                    </span>
                  </span>
                </div>
                <ul className="mt-6 space-y-3 text-sm text-muted">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warm" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/signup"
                  className={`mt-8 block rounded-full px-5 py-2.5 text-center text-sm font-medium transition ${
                    plan.id === "premium"
                      ? "bg-accent text-white hover:bg-accent2"
                      : "bg-ink text-base hover:bg-warm"
                  }`}
                >
                  {plan.id === "premium" ? "Go Premium" : "Start free"}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
