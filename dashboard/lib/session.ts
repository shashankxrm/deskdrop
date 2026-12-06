export const sessionCookieName = "deskdrop_device";

/** Match API COOKIE_SECURE: true behind HTTPS in production; false for local HTTP dev. */
export function cookieSecure(): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  return false;
}

export function sessionCookieOptions(maxAge = 365 * 24 * 3600) {
  return {
    httpOnly: true,
    path: "/",
    sameSite: "lax" as const,
    secure: cookieSecure(),
    maxAge,
  };
}

export function tokenFromClaimBody(body: unknown): string {
  if (!body || typeof body !== "object" || Array.isArray(body)) return "";
  const t = (body as { token?: unknown }).token;
  return typeof t === "string" ? t : "";
}