import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-edge/60 bg-base/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-7 w-9 items-center justify-center rounded-[3px] border-2 border-ink bg-transparent">
            <span className="h-2.5 w-2.5 rounded-full bg-warm" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            Reelmind
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-muted md:flex">
          <Link href="/#how-it-works" className="transition hover:text-ink">
            How it works
          </Link>
          <Link href="/pricing" className="transition hover:text-ink">
            Pricing
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden text-sm text-muted transition hover:text-ink sm:block"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-base transition hover:bg-warm"
          >
            Start free
          </Link>
        </div>
      </div>
    </header>
  );
}
