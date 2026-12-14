"use client";

import { useEffect, useState } from "react";
import { inviteSecondsLeft } from "@/lib/format";
import { qrPayload } from "@/lib/pairing";

type Props = {
  code: string;
  origin?: string;
  expiresAt?: string;
  onNewCode?: () => void;
  busyNewCode?: boolean;
};

function formatCountdown(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function InviteQR({ code, origin = "", expiresAt, onNewCode, busyNewCode }: Props) {
  const [src, setSrc] = useState("");
  const [left, setLeft] = useState(() => (expiresAt ? inviteSecondsLeft(expiresAt) : 0));
  const payload = qrPayload(code, origin);
  const expired = expiresAt ? left <= 0 : false;

  useEffect(() => {
    if (!expiresAt) return;
    const tick = () => setLeft(inviteSecondsLeft(expiresAt));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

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
    <figure
      className={`overflow-hidden rounded-lg border bg-surface ${expired ? "border-dashed border-muted opacity-90" : "border-line"}`}
    >
      <div className="flex flex-col items-center gap-4 p-5 sm:flex-row sm:items-start">
        {src ? (
          <img
            src={src}
            width={176}
            height={176}
            alt={`QR for ${code}`}
            className={`size-44 rounded-md bg-ink ${expired ? "grayscale" : ""}`}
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
            <p className={`mt-2 text-sm ${expired ? "text-danger" : "text-muted"}`}>
              {expired ? "Code expired — mint a new one." : <>Expires in {formatCountdown(left)}</>}
            </p>
          ) : null}
          {expired && onNewCode ? (
            <button
              type="button"
              disabled={busyNewCode}
              onClick={onNewCode}
              className="mt-3 rounded-md bg-accent px-3 py-2 text-sm font-medium text-bg transition hover:bg-accent-dim disabled:opacity-50"
            >
              Get a new code
            </button>
          ) : null}
          {!expired ? (
            <ol className="mt-4 space-y-2 text-sm leading-relaxed text-muted">
              <li>
                Phone: scan this QR, then <strong className="text-ink">Pair as phone</strong>.
              </li>
              <li>Mac: pair with the same code, then run the agent.</li>
              <li>
                Another browser: open the home page, paste this code under <strong className="text-ink">Join</strong>{" "}
                (not Start a new pairing).
              </li>
            </ol>
          ) : null}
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