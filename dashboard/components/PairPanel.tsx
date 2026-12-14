import { useState } from "react";
import { codeComplete, normalizeCode } from "@/lib/pairing";
import { Alert } from "@/components/Shell";

type Props = {
  busy?: boolean;
  error?: string;
  onStart: () => void;
  onJoin: (code: string) => void;
};

export function PairPanel({ busy, error, onStart, onJoin }: Props) {
  const [code, setCode] = useState("");
  const ready = codeComplete(code);
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-10 sm:px-6">
      <div className="animate-rise grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-accent">Closed beta</p>
          <h1 className="mt-3 max-w-xl font-display text-4xl font-medium leading-[1.1] tracking-tight text-ink sm:text-5xl">
            A link on your phone. Open on the desk.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
            Start here on this computer. Scan the QR with the phone, pair the Mac with the same code, then share.
            No password. One pairing is one person.
          </p>
          <p className="mt-3 text-sm text-muted">
            <a href="/connect" className="text-ink underline decoration-line underline-offset-4 hover:text-accent">
              Full steps
            </a>
          </p>
        </div>

        <div className="rounded-lg border border-line bg-surface/80 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-sm">
          {error ? <div className="mb-4"><Alert>{error}</Alert></div> : null}
          <button
            type="button"
            disabled={busy}
            onClick={onStart}
            className="w-full rounded-md bg-accent px-4 py-3 text-sm font-medium text-bg transition hover:bg-accent-dim disabled:opacity-50"
          >
            Start a new pairing
          </button>
          <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-muted">
            <span className="h-px flex-1 bg-line" />
            or join
            <span className="h-px flex-1 bg-line" />
          </div>
          <p className="mb-3 text-sm text-muted">
            Already paired on your phone or Mac? Get a fresh code (about 3 minutes) from{" "}
            <strong className="text-ink">Add a device</strong> on the phone,{" "}
            <strong className="text-ink">Add a phone or laptop</strong> after signing in here, or{" "}
            <code className="font-mono text-xs text-ink">deskdrop-agent invite</code> on the Mac. Paste
            it below — do not use Start a new pairing.
          </p>
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (ready) onJoin(normalizeCode(code));
            }}
          >
            <label className="text-sm text-ink">
              Pairing code
              <input
                aria-label="Pairing code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder="ABCD-EFGH"
                className="mt-1.5 w-full rounded-md border border-line bg-bg px-3 py-2.5 font-mono text-lg tracking-[0.18em] text-ink placeholder:text-muted/50"
              />
            </label>
            <button
              type="submit"
              disabled={busy || !ready}
              className="rounded-md border border-line px-4 py-2.5 text-sm text-ink transition hover:border-accent hover:text-accent disabled:opacity-40"
            >
              Join
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
