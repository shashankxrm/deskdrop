import { afterEach, describe, expect, it } from "vitest";
import { cookieSecure, sessionCookieOptions, tokenFromClaimBody } from "./session";

describe("tokenFromClaimBody", () => {
  it("reads token before the proxy strips it", () => {
    expect(tokenFromClaimBody({ token: "abc", device_id: "d" })).toBe("abc");
    expect(tokenFromClaimBody({ device_id: "d" })).toBe("");
  });
  it("web claims omit token so the proxy must copy Set-Cookie from the API", () => {
    expect(tokenFromClaimBody({ device_id: "d", type: "web" })).toBe("");
  });
});

describe("cookieSecure", () => {
  const prev = process.env.COOKIE_SECURE;

  afterEach(() => {
    if (prev === undefined) delete process.env.COOKIE_SECURE;
    else process.env.COOKIE_SECURE = prev;
  });

  it("defaults false for local HTTP dev", () => {
    delete process.env.COOKIE_SECURE;
    expect(cookieSecure()).toBe(false);
    expect(sessionCookieOptions().secure).toBe(false);
  });

  it("honors COOKIE_SECURE=true for production HTTPS", () => {
    process.env.COOKIE_SECURE = "true";
    expect(cookieSecure()).toBe(true);
    expect(sessionCookieOptions().secure).toBe(true);
  });
});
