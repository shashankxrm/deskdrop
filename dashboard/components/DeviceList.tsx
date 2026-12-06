"use client";

import { useEffect, useState } from "react";
import { deviceLabel, formatLastSeen } from "@/lib/format";
import type { Device } from "@/lib/api";

type Props = {
  devices: Device[];
  onRevoke: (id: string) => void;
  onRename: (id: string, name: string) => void | Promise<void>;
  busyId?: string;
  renamingId?: string;
};

function TypeMark({ type }: { type: string }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-raised text-accent" aria-hidden>
      {type === "phone" ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="7" y="3" width="10" height="18" rx="2" />
          <path d="M11 18h2" />
        </svg>
      ) : type === "laptop" ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="4" y="5" width="16" height="11" rx="1.5" />
          <path d="M2 19h20" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" />
        </svg>
      )}
    </span>
  );
}

function RenameRow({
  device,
  onRename,
  disabled,
}: {
  device: Device;
  onRename: (name: string) => void;
  disabled?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(device.name);
  const label = deviceLabel(device.name, device.type);

  useEffect(() => {
    if (!editing) setDraft(device.name);
  }, [device.name, editing]);

  function save() {
    const next = draft.trim();
    setEditing(false);
    if (!next || next === device.name.trim()) {
      setDraft(device.name);
      return;
    }
    onRename(next);
  }

  if (editing) {
    return (
      <form
        className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <input
          aria-label={`Name for ${label}`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={64}
          autoFocus
          disabled={disabled}
          className="min-w-0 flex-1 rounded-md border border-line bg-bg px-2 py-1 text-sm text-ink"
          onBlur={() => save()}
        />
        <button type="submit" disabled={disabled} className="text-sm text-accent">
          Save
        </button>
      </form>
    );
  }

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <p className="truncate font-medium text-ink">{label}</p>
      {device.current ? (
        <span className="shrink-0 rounded-full bg-accent/20 px-2 py-0.5 text-xs font-medium text-accent">
          This browser
        </span>
      ) : null}
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          setDraft(device.name.trim() || label);
          setEditing(true);
        }}
        className="shrink-0 text-xs text-muted underline decoration-line underline-offset-2 hover:text-ink"
      >
        Rename
      </button>
    </div>
  );
}

export function DeviceList({ devices, onRevoke, onRename, busyId, renamingId }: Props) {
  if (devices.length === 0) {
    return <p className="text-sm text-muted">No devices on this pairing yet.</p>;
  }
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {devices.map((d) => {
        const busy = busyId === d.id || renamingId === d.id;
        return (
          <li
            key={d.id}
            className="flex items-start gap-3 rounded-lg border border-line bg-surface px-3 py-3"
          >
            <TypeMark type={d.type} />
            <div className="min-w-0 flex-1">
              <RenameRow device={d} disabled={busy} onRename={(name) => void onRename(d.id, name)} />
              <p className="mt-0.5 text-sm capitalize text-muted">{d.type}</p>
              <p className="mt-0.5 text-xs text-muted">{formatLastSeen(d.last_seen_at)}</p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => onRevoke(d.id)}
              className="shrink-0 rounded-md px-2 py-1 text-sm text-muted transition hover:text-danger disabled:opacity-50"
            >
              Unpair
            </button>
          </li>
        );
      })}
    </ul>
  );
}