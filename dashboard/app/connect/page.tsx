"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function CodeFromQR() {
  const code = useSearchParams().get("code");
  if (!code) return null;
  return (
    <p className="rounded-md border border-accent/30 bg-accent/10 px-4 py-3 font-mono text-lg tracking-[0.12em] text-ink">
      Code from this link: {code}. On the{" "}
      <Link href="/" className="text-accent underline-offset-4 hover:underline">
        home page
      </Link>
      , paste it under <strong className="text-ink">Connect this browser</strong>.
    </p>
  );
}

export default function ConnectPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 animate-rise px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">Setup guide</h1>
      <div className="mt-6 space-y-6 text-base leading-relaxed text-muted">
        <Suspense>
          <CodeFromQR />
        </Suspense>
        <section className="rounded-lg border border-line bg-surface/60 p-5">
          <h2 className="font-display text-lg font-medium text-ink">Connect this browser</h2>
          <p className="mt-2 text-sm">
            Phone or Mac already on DeskDrop? Open the{" "}
            <Link href="/" className="text-accent underline-offset-4 hover:underline">
              home page
            </Link>
            , paste an invite code, and tap <strong className="text-ink">Connect</strong>. Get a code from{" "}
            <strong className="text-ink">Add a device</strong> on the phone or{" "}
            <code className="font-mono text-xs text-ink">deskdrop-agent invite</code> on the Mac.
          </p>
        </section>
        <section>
          <h2 className="font-display text-lg font-medium text-ink">First-time setup</h2>
          <ol className="mt-4 list-decimal space-y-4 pl-5 text-sm text-ink marker:text-accent">
            <li>
              On the{" "}
              <Link href="/" className="text-accent underline-offset-4 hover:underline">
                home page
              </Link>
              , choose <strong>Start a new pairing</strong>. A QR and code appear.
            </li>
            <li>
              On the phone: <strong>Scan QR</strong>, then <strong>Pair as phone</strong>.
            </li>
            <li>
              On the Mac:
              <pre className="mt-2 overflow-x-auto rounded-md border border-line bg-surface p-4 font-mono text-xs text-ink">
                {`deskdrop-agent pair -code ABCD-EFGH\ndeskdrop-agent run`}
              </pre>
            </li>
            <li>Share a link from the phone; it opens on the Mac within about 10 seconds.</li>
          </ol>
        </section>
        <p>
          <Link href="/" className="text-accent underline-offset-4 hover:underline">
            Back to home
          </Link>
        </p>
      </div>
    </main>
  );
}