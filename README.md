# Reelmind

A full text-to-video product: marketing site, auth, a Free plan (3-minute
videos, 3 renders/day) and a $20/mo Premium plan (up to 40-minute videos,
unlimited renders), billing via Stripe, and a dashboard with render history.

Video generation ships in **mock mode** — it returns a real sample clip after
a short simulated render, so the entire product works immediately with zero
external AI keys. Swap in a real text-to-video API later by editing one file
(`lib/video-provider.ts`) — nothing else changes.

Everything below can be done by clicking around in three dashboards
(Supabase, Vercel, Stripe) — no terminal required.

---

## 1. Create your database (Supabase) — ~5 min

1. Go to [supabase.com](https://supabase.com) → New project. Pick any name/password/region.
2. Once it's ready, open **SQL Editor** → **New query**.
3. Open `supabase/schema.sql` from this project, copy its entire contents, paste into the editor, and click **Run**.
4. Go to **Project Settings → API**. You'll need three values in a minute:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret)
5. Go to **Authentication → Providers** and confirm Email is enabled. Under **Authentication → URL Configuration**, you can turn off "Confirm email" while testing so signup logs you straight in.

## 2. Set up billing (Stripe) — ~5 min

1. Go to [dashboard.stripe.com](https://dashboard.stripe.com) (test mode is fine to start).
2. **Product catalog → Add product**: name it "Reelmind Premium", price **$20.00 / month**, recurring. Save, then copy the **Price ID** (`price_...`) — that's `STRIPE_PREMIUM_PRICE_ID`.
3. **Developers → API keys**: copy the **Secret key** → `STRIPE_SECRET_KEY`.
4. **Developers → Webhooks → Add endpoint** (do this *after* step 3 below, once you have your live Vercel URL):
   - Endpoint URL: `https://YOUR-DOMAIN/api/stripe-webhook`
   - Events to send: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
   - Copy the **Signing secret** (`whsec_...`) → `STRIPE_WEBHOOK_SECRET`

## 3. Deploy the site (Vercel) — ~5 min, no terminal

1. Put this project folder in a GitHub repo. Easiest way with no terminal: go to [github.com/new](https://github.com/new), create an empty repo, then use **"uploading an existing file"** on the repo page and drag in this whole folder (or use GitHub Desktop if you prefer a GUI).
2. Go to [vercel.com/new](https://vercel.com/new), import that GitHub repo.
3. Before clicking Deploy, open **Environment Variables** and add everything from `.env.example` with your real values:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` → your future Vercel URL, e.g. `https://reelmind.vercel.app`
   - `STRIPE_SECRET_KEY`
   - `STRIPE_PREMIUM_PRICE_ID`
   - `STRIPE_WEBHOOK_SECRET` (add this after step 2.4 — you can redeploy anytime to update env vars)
   - `VIDEO_PROVIDER` = `mock`
4. Click **Deploy**. Vercel builds and gives you a live URL like `https://reelmind-yourname.vercel.app`.
5. Go back to Stripe's webhook setup (step 2.4) now that you have this URL, and paste it in.

That's it — your live URL is the one Vercel gives you after deploy. Every
push to the GitHub repo redeploys automatically.

## 4. Going live with real AI video generation (optional, later)

Open `lib/video-provider.ts`. Implement `generateWithRealProvider` using your
chosen vendor's API (Luma Dream Machine, Runway, Google Veo, Pika, etc. all
have a "create generation → poll status → download URL" flow — the shape is
already stubbed in for you). Set `VIDEO_PROVIDER=live` and `VIDEO_API_KEY` in
Vercel's environment variables, redeploy, and you're generating real AI video.

## Local development (optional)

If you do want to run it locally at some point: install dependencies, copy
`.env.example` to `.env.local` and fill in your values, then start the dev
server. Any Node.js guide for "run a Next.js app" covers the two commands
involved — this file intentionally skips them since you asked for a no-terminal
path.

## Project structure

```
app/
  page.tsx                        Landing page
  pricing/page.tsx                Pricing page
  login/, signup/                 Auth pages (Supabase email/password)
  dashboard/                      Generate form, usage meter, render history
  api/generate-video/             Enforces plan limits, calls the video provider
  api/create-checkout-session/    Starts Stripe Checkout for Premium
  api/stripe-webhook/             Syncs subscription status back to Supabase
lib/
  plans.ts                        Single source of truth for plan limits
  video-provider.ts               Swap mock → real AI video API here
  supabase/                       Browser / server / admin Supabase clients
supabase/schema.sql                Full DB schema — run this once in Supabase
```
