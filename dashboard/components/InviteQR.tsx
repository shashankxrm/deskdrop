"use client";

import { useEffect, useState } from "react";
import { qrPayload } from "@/lib/pairing";

type Props = {
  code: string;
  origin?: string;
  expiresAt?: string;
};

export function InviteQR({ code, origin = "", expiresAt }: Props) {
  const [src, setSrc] = useState("");
  const payload = qrPayload(code, origin);
  useEffect(() => {
    let cancelled = false;
    import("qrcode").then((QR) =>
      QR.toDataURL(payload, {
        margin: 2,
        width: 320,
        color: { dark: "#0c0b0a", light: "#f3ece4" },
      }).then((url) => {
        if (!cancelled) setSrc(url);
      }),
    );
    return () => {
      cancelled = true;
    };
  }, [payload]);
  return (
    <figure className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="flex flex-col items-center gap-4 p-5 sm:flex-row sm:items-start">
        {src ? (
          <img
            src={src}
            width={176}
            height={176}
            alt={`QR for ${code}`}
            className="size-44 rounded-md bg-ink"
          />
        ) : (
          <p className="flex size-44 items-center justify-center rounded-md bg-ink text-sm text-bg">QR…</p>
        )}
        <figcaption className="min-w-0 flex-1">
          <p className="text-sm text-muted">Pairing code</p>
          <code data-testid="invite-code" className="mt-1 block font-mono text-2xl tracking-[0.14em] text-ink">
            {code}
          </code>
          {expiresAt ? (
            <p className="mt-2 text-xs text-muted">Expires {new Date(expiresAt).toLocaleTimeString()}</p>
          ) : null}
          <ol className="mt-4 space-y-2 text-sm leading-relaxed text-muted">
            <li>
              Phone: scan this QR, then <strong className="text-ink">Pair as phone</strong>.
            </li>
            <li>Mac: pair with the same code, then run the agent.</li>
          </ol>
          <details className="mt-3 text-sm text-muted">
            <summary className="cursor-pointer text-ink">Mac commands</summary>
            <pre className="mt-2 overflow-x-auto rounded-md bg-bg p-3 font-mono text-xs text-ink">
              {`deskdrop-agent pair -code ${code}\ndeskdrop-agent run`}
            </pre>
          </details>
        </figcaption>
      </div>
    </figure>
  );
}
