"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function CodeFromQR() {
  const code = useSearchParams().get("code");
  if (!code) return null;
  return (
    <p className="rounded-md border border-accent/30 bg-accent/10 px-4 py-3 font-mono text-lg tracking-[0.12em] text-ink">
      Pairing code from this QR: {code}. Open deskdrop on the phone and scan this same QR (or paste the code).
    </p>
  );
}

export default function ConnectPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 animate-rise px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
        Connect phone and laptop
      </h1>
      <div className="mt-6 space-y-6 text-base leading-relaxed text-muted">
        <Suspense>
          <CodeFromQR />
        </Suspense>
        <section className="rounded-lg border border-line bg-surface/60 p-4 text-sm text-muted">
          <h2 className="font-medium text-ink">Join this browser to an existing chain</h2>
          <p className="mt-2">
            Phone or Mac already paired, but this computer is not? On the{" "}
            <Link href="/" className="text-accent underline-offset-4 hover:underline">
              home page
            </Link>
            , use <strong className="text-ink">Join</strong> with a fresh code from{" "}
            <strong className="text-ink">Add a device</strong> on the phone,{" "}
            <strong className="text-ink">Add a phone or laptop</strong> on a signed-in browser, or{" "}
            <code className="font-mono text-xs text-ink">deskdrop-agent invite</code> on the Mac. Codes
            last about three minutes.
          </p>
          <p className="mt-2">
            <strong className="text-ink">Start a new pairing</strong> only when you have no devices yet — it
            creates a separate chain.
          </p>
        </section>
        <h2 className="text-lg font-medium text-ink">First-time setup</h2>
        <ol className="list-decimal space-y-4 pl-5 text-ink marker:text-accent">
          <li>
            On this computer, go to the{" "}
            <Link href="/" className="text-accent underline-offset-4 hover:underline">
              home page
            </Link>{" "}
            and tap <strong>Start a new pairing</strong> (or <strong>Add a phone or laptop</strong> if you are already
            signed in). A QR appears.
          </li>
          <li>
            On the phone, open deskdrop. <strong>Scan QR</strong> then <strong>Pair as phone</strong>. The QR is a link
            to this site plus the code — it fills API URL and code. You do not need Forget first.
          </li>
          <li>
            On the Mac, with the same code:
            <pre className="mt-2 overflow-x-auto rounded-md border border-line bg-surface p-4 font-mono text-sm text-ink">
              {`deskdrop-agent pair -code ABCD-EFGH\ndeskdrop-agent run`}
            </pre>
          </li>
          <li>Share a link from the phone. The laptop browser opens it within about 10 seconds.</li>
        </ol>
        <p>
          Pair the laptop <strong className="text-ink">before</strong> you share. A new “Start a new pairing” is a new
          user — use Add a phone or laptop instead.
        </p>
        <p>
          <Link href="/" className="text-accent underline-offset-4 hover:underline">
            Back
          </Link>
        </p>
      </div>
    </main>
  );
}
