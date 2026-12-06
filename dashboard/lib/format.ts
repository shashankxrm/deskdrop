export function deviceLabel(name: string, type: string): string {
  const n = name.trim();
  if (n) return n;
  if (type === "phone") return "Unnamed phone";
  if (type === "laptop") return "Unnamed laptop";
  if (type === "web") return "Unnamed browser";
  return "Unnamed device";
}

export function formatWhen(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatLastSeen(iso: string | undefined): string {
  if (!iso) return "Not seen yet";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const sec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (sec < 90) return "Last seen just now";
  if (sec < 3600) return `Last seen ${Math.floor(sec / 60)}m ago`;
  if (sec < 86400) return `Last seen ${Math.floor(sec / 3600)}h ago`;
  return `Last seen ${formatWhen(iso)}`;
}

export function inviteSecondsLeft(expiresAt: string, now = Date.now()): number {
  const end = new Date(expiresAt).getTime();
  if (Number.isNaN(end)) return 0;
  return Math.max(0, Math.floor((end - now) / 1000));
}

export function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
