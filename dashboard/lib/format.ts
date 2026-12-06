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

export type DeliveryLike = {
  name: string;
  type: string;
  acked_at?: string;
};

export function deliveryStatus(deliveries: DeliveryLike[] | undefined): string {
  const rows = deliveries ?? [];
  if (rows.length === 0) return "No laptop was paired when shared";
  const pending = rows.filter((d) => !d.acked_at);
  const acked = rows.filter((d) => d.acked_at);
  if (pending.length === 0) {
    if (acked.length === 1) {
      return `Opened on ${deviceLabel(acked[0].name, acked[0].type)}`;
    }
    return `Opened on ${acked.length} laptops`;
  }
  if (acked.length === 0) {
    if (pending.length === 1) {
      return `Waiting on ${deviceLabel(pending[0].name, pending[0].type)}`;
    }
    return `Waiting on ${pending.length} laptops`;
  }
  const names = pending.map((d) => deviceLabel(d.name, d.type)).join(", ");
  return `Opened on ${acked.length}; waiting on ${names}`;
}

export function senderLabel(sender: { name?: string; type?: string } | undefined): string {
  if (!sender) return "Unknown sender";
  return deviceLabel(sender.name ?? "", sender.type ?? "");
}

export function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
