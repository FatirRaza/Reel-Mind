import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-edge/60 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-muted sm:flex-row">
        <p>© {new Date().getFullYear()} Reelmind. Every frame, written first.</p>
        <div className="flex gap-6">
          <Link href="/pricing" className="transition hover:text-ink">
            Pricing
          </Link>
          <Link href="/login" className="transition hover:text-ink">
            Log in
          </Link>
        </div>
      </div>
    </footer>
  );
}
