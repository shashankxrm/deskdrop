import { deviceLabel } from "@/lib/format";
import type { Device } from "@/lib/api";

type Props = {
  devices: Device[];
  onRevoke: (id: string) => void;
  busyId?: string;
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

export function DeviceList({ devices, onRevoke, busyId }: Props) {
  if (devices.length === 0) {
    return <p className="text-sm text-muted">No devices on this pairing yet.</p>;
  }
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {devices.map((d) => (
        <li
          key={d.id}
          className="flex items-center gap-3 rounded-lg border border-line bg-surface px-3 py-3"
        >
          <TypeMark type={d.type} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-ink">{deviceLabel(d.name, d.type)}</p>
            <p className="text-sm text-muted">{d.type}</p>
          </div>
          <button
            type="button"
            disabled={busyId === d.id}
            onClick={() => onRevoke(d.id)}
            className="shrink-0 rounded-md px-2 py-1 text-sm text-muted transition hover:text-danger disabled:opacity-50"
          >
            Unpair
          </button>
        </li>
      ))}
    </ul>
  );
}
