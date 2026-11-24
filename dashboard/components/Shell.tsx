import type { ReactNode } from "react";
import Link from "next/link";

export function Wordmark({ as: Tag = "p" }: { as?: "p" | "h1" }) {
  return (
    <Tag className="font-display text-[1.65rem] font-medium tracking-tight text-ink sm:text-3xl">
      <Link href="/" className="text-ink no-underline">
        deskdrop
      </Link>
    </Tag>
  );
}

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-baseline justify-between px-4 pt-6 sm:px-6">
      <Wordmark />
      <p className="hidden text-sm text-muted sm:block">Share a URL. Your laptop opens it.</p>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <p className="flex gap-4 text-sm text-muted">
        <Link href="/connect" className="text-muted underline decoration-line underline-offset-4 hover:text-ink">
          Connect
        </Link>
        <Link href="/privacy" className="text-muted underline decoration-line underline-offset-4 hover:text-ink">
          Privacy
        </Link>
      </p>
    </footer>
  );
}

export function Alert({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger"
    >
      {children}
    </p>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="font-display text-xl font-medium tracking-tight text-ink">{children}</h2>;
}
