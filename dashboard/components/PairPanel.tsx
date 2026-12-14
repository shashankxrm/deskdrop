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
            Pair your phone and Mac once, then share links between them. No account or password.
          </p>
          <p className="mt-3 text-sm text-muted">
            <a href="/connect" className="text-ink underline decoration-line underline-offset-4 hover:text-accent">
              Setup guide
            </a>
          </p>
        </div>

        <div className="rounded-lg border border-line bg-surface/80 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-sm">
          {error ? (
            <div className="mb-4">
              <Alert>{error}</Alert>
            </div>
          ) : null}
          <h2 className="font-display text-xl font-medium tracking-tight text-ink">Connect this browser</h2>
          <p className="mt-2 text-sm text-muted">
            The site does not store your code — create a new one on a device that is already paired, then paste it
            below. It lasts about 3 minutes.
          </p>
          <div className="mt-4 rounded-md border border-line bg-bg/60 px-4 py-3 text-sm text-muted">
            <p className="font-medium text-ink">Where to get the code</p>
            <ul className="mt-2 list-none space-y-3">
              <li>
                <span className="text-ink">Phone</span> — open deskdrop → tap{" "}
                <strong className="font-normal text-ink">Add a device</strong> → copy{" "}
                <span className="font-mono text-xs text-ink">ABCD-EFGH</span> from the screen.
              </li>
              <li>
                <span className="text-ink">Mac</span> — in Terminal, run{" "}
                <code className="font-mono text-xs text-ink">deskdrop-agent invite</code> and copy the line it prints.
              </li>
            </ul>
          </div>
          <form
            className="mt-5 flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (ready) onJoin(normalizeCode(code));
            }}
          >
            <label className="text-sm text-ink">
              Invite code
              <input
                aria-label="Invite code"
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
              className="w-full rounded-md bg-accent px-4 py-3 text-sm font-medium text-bg transition hover:bg-accent-dim disabled:opacity-40"
            >
              Connect
            </button>
          </form>
          <p className="mt-6 border-t border-line pt-5 text-center text-sm text-muted">
            Setting up DeskDrop for the first time?{" "}
            <button
              type="button"
              disabled={busy}
              onClick={onStart}
              className="text-ink underline decoration-line underline-offset-4 transition hover:text-accent disabled:opacity-50"
            >
              Start a new pairing
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}