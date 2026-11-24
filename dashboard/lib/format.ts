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

export function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
