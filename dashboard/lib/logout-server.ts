type DeviceRow = { id: string; current?: boolean };

/** Revokes the web device for this cookie before the session cookie is cleared. */
export async function revokeCurrentWebDevice(apiBase: string, cookieHeader: string): Promise<void> {
  const cookie = cookieHeader.trim();
  if (!cookie) return;
  const root = apiBase.replace(/\/$/, "");
  const headers = { cookie };
  const listRes = await fetch(`${root}/v1/devices`, { headers });
  if (!listRes.ok) return;
  let body: { devices?: DeviceRow[] };
  try {
    body = (await listRes.json()) as { devices?: DeviceRow[] };
  } catch {
    return;
  }
  const me = body.devices?.find((d) => d.current);
  if (!me?.id) return;
  await fetch(`${root}/v1/devices/${me.id}`, { method: "DELETE", headers });
}