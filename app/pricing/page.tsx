import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { PLANS } from "@/lib/plans";
import Link from "next/link";

export default function PricingPage() {
  return (
    <>
      <Navbar />
      <section className="px-6 py-20">
        <div className="mx-auto max-w-5xl text-center">
          <h1 className="font-display text-4xl font-medium sm:text-5xl">
            Simple pricing, full-length films
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-muted">
            Start free. Upgrade the moment a scene needs more runtime than the
            free reel allows.
          </p>

          <div className="mt-14 grid gap-6 text-left sm:grid-cols-2">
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
                  <h2 className="font-display text-2xl">{plan.name}</h2>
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
                  href={plan.id === "premium" ? "/dashboard?checkout=1" : "/signup"}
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

          <p className="mt-10 text-sm text-muted">
            Cancel anytime from your dashboard. No contracts.
          </p>
        </div>
      </section>
      <Footer />
    </>
  );
}
