"use client";

import { useCallback, useEffect, useState } from "react";
import { DeviceList } from "@/components/DeviceList";
import { HistoryList } from "@/components/HistoryList";
import { InviteQR } from "@/components/InviteQR";
import { PairPanel } from "@/components/PairPanel";
import { Alert, SectionTitle } from "@/components/Shell";
import {
  claimWeb,
  clearSession,
  createPairing,
  deleteAccount,
  listDevices,
  listHistory,
  renameDevice,
  revokeDevice,
  type Device,
  type HistoryLink,
} from "@/lib/api";
import { deviceLabel } from "@/lib/format";

export default function HomePage() {
  const [phase, setPhase] = useState<"loading" | "pair" | "app">("loading");
  const [devices, setDevices] = useState<Device[]>([]);
  const [links, setLinks] = useState<HistoryLink[]>([]);
  const [invite, setInvite] = useState<{ code: string; expires_at: string } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [renamingId, setRenamingId] = useState("");
  const [confirm, setConfirm] = useState("");
  const [historyFilter, setHistoryFilter] = useState("");
  const [historyNext, setHistoryNext] = useState<string | undefined>();
  const [historyMoreBusy, setHistoryMoreBusy] = useState(false);

  const loadHistoryPage = useCallback(async (filter: string, cursor?: string, append = false) => {
    const page = await listHistory({
      createdBy: filter || undefined,
      cursor,
    });
    setLinks((prev) => (append ? [...prev, ...page.links] : page.links));
    setHistoryNext(page.next_cursor);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const d = await listDevices();
      if (!d.ok) {
        if (d.status === 401) await clearSession();
        setPhase("pair");
        setDevices([]);
        return;
      }
      setDevices(d.devices);
      setPhase("app");
      try {
        await loadHistoryPage(historyFilter);
      } catch {
        setLinks([]);
        setHistoryNext(undefined);
      }
    } catch {
      setPhase("pair");
      setDevices([]);
    }
  }, [historyFilter, loadHistoryPage]);

  async function onHistoryFilter(next: string) {
    setHistoryFilter(next);
    setHistoryMoreBusy(true);
    setError("");
    try {
      await loadHistoryPage(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : "failed");
      setLinks([]);
      setHistoryNext(undefined);
    } finally {
      setHistoryMoreBusy(false);
    }
  }

  async function loadMoreHistory() {
    if (!historyNext) return;
    setHistoryMoreBusy(true);
    setError("");
    try {
      await loadHistoryPage(historyFilter, historyNext, true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "failed");
    } finally {
      setHistoryMoreBusy(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function startNew() {
    setBusy(true);
    setError("");
    try {
      await clearSession();
      const first = await createPairing();
      await claimWeb(first.code, "Dashboard");
      const extra = await createPairing();
      setInvite(extra);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "failed");
    } finally {
      setBusy(false);
    }
  }

  async function join(code: string) {
    setBusy(true);
    setError("");
    try {
      await claimWeb(code, "Dashboard");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "failed");
    } finally {
      setBusy(false);
    }
  }

  async function mintInvite() {
    setBusy(true);
    setError("");
    try {
      setInvite(await createPairing());
    } catch (e) {
      setError(e instanceof Error ? e.message : "failed");
    } finally {
      setBusy(false);
    }
  }

  async function onRename(id: string, name: string) {
    setRenamingId(id);
    setError("");
    try {
      await renameDevice(id, name);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "failed");
    } finally {
      setRenamingId("");
    }
  }

  async function onRevoke(id: string) {
    const wasThisBrowser = devices.find((d) => d.id === id)?.current;
    setBusyId(id);
    setError("");
    try {
      await revokeDevice(id);
      if (wasThisBrowser) await clearSession();
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "failed");
    } finally {
      setBusyId("");
    }
  }

  async function onDelete() {
    if (confirm !== "DELETE") return;
    setBusy(true);
    try {
      await deleteAccount();
      setInvite(null);
      setConfirm("");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "failed");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await clearSession();
    setInvite(null);
    await refresh();
  }

  if (phase === "loading") {
    return (
      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-24 sm:px-6">
        <p className="animate-fade text-muted">Loading…</p>
      </main>
    );
  }
  if (phase === "pair") {
    return <PairPanel busy={busy} error={error} onStart={() => void startNew()} onJoin={(c) => void join(c)} />;
  }

  const hasLaptop = devices.some((d) => d.type === "laptop");

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 animate-rise px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">This pairing’s devices and links. Not the rest of the site.</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void mintInvite()}
            disabled={busy}
            className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-bg transition hover:bg-accent-dim disabled:opacity-50"
          >
            Add a phone or laptop
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="rounded-md border border-line px-3 py-2 text-sm text-ink transition hover:border-accent"
          >
            Sign out
          </button>
        </div>
      </div>

      {error ? (
        <div className="mb-6">
          <Alert>{error}</Alert>
        </div>
      ) : null}

      {invite ? (
        <InviteQR
          code={invite.code}
          origin={typeof window !== "undefined" ? window.location.origin : ""}
          expiresAt={invite.expires_at}
          busyNewCode={busy}
          onNewCode={() => void mintInvite()}
        />
      ) : (
        <p className="rounded-lg border border-dashed border-line bg-surface/40 px-4 py-5 text-sm text-muted">
          Tap <strong className="text-ink">Add a phone or laptop</strong> for a QR. Pair the laptop before you share.
        </p>
      )}

      {!hasLaptop ? (
        <p className="mt-4 text-sm text-accent">No laptop on this pairing yet — shares will wait until one is paired.</p>
      ) : null}

      <section className="mt-10">
        <SectionTitle>Devices</SectionTitle>
        <div className="mt-4">
          <DeviceList
            devices={devices}
            onRevoke={(id) => void onRevoke(id)}
            onRename={(id, name) => void onRename(id, name)}
            busyId={busyId}
            renamingId={renamingId}
          />
        </div>
      </section>

      <section className="mt-10">
        <SectionTitle>History</SectionTitle>
        <p className="mt-1 text-sm text-muted">
          Every device on this pairing sees the same list — not other users on deskdrop. Delivered links purge
          about 30 days after they are opened on a laptop.
        </p>
        {devices.some((d) => d.type === "phone") ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={historyMoreBusy}
              onClick={() => void onHistoryFilter("")}
              className={`rounded-full px-3 py-1 text-xs ${historyFilter === "" ? "bg-accent text-bg" : "border border-line text-muted"}`}
            >
              All
            </button>
            {devices
              .filter((d) => d.type === "phone")
              .map((d) => (
                <button
                  key={d.id}
                  type="button"
                  disabled={historyMoreBusy}
                  onClick={() => void onHistoryFilter(d.id)}
                  className={`rounded-full px-3 py-1 text-xs ${historyFilter === d.id ? "bg-accent text-bg" : "border border-line text-muted"}`}
                >
                  From {deviceLabel(d.name, d.type)}
                </button>
              ))}
          </div>
        ) : null}
        <div className="mt-4">
          <HistoryList
            links={links}
            hasMore={Boolean(historyNext)}
            busyMore={historyMoreBusy}
            onLoadMore={() => void loadMoreHistory()}
          />
        </div>
      </section>

      <section className="mt-12 rounded-lg border border-line bg-surface px-4 py-5">
        <h2 className="font-display text-lg font-medium text-ink">Delete account</h2>
        <p className="mt-1 max-w-xl text-sm text-muted">
          Wipes this pairing chain on the server. Type DELETE to confirm.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <input
            aria-label="Type DELETE to confirm"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="DELETE"
            className="w-40 rounded-md border border-line bg-bg px-3 py-2 font-mono text-sm text-ink"
          />
          <button
            type="button"
            disabled={busy || confirm !== "DELETE"}
            onClick={() => void onDelete()}
            className="rounded-md border border-danger/50 px-3 py-2 text-sm text-danger transition hover:bg-danger/10 disabled:opacity-40"
          >
            Delete account
          </button>
        </div>
      </section>
    </main>
  );
}
