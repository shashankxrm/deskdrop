import { afterEach, describe, expect, it, vi } from "vitest";
import { revokeCurrentWebDevice } from "./logout-server";

describe("revokeCurrentWebDevice", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("DELETEs the device marked current", async () => {
    const calls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        calls.push(`${init?.method ?? "GET"} ${url}`);
        if (url.endsWith("/v1/devices")) {
          return new Response(
            JSON.stringify({
              devices: [
                { id: "other", type: "phone" },
                { id: "web-1", type: "web", current: true },
              ],
            }),
            { status: 200 },
          );
        }
        return new Response(null, { status: 204 });
      }),
    );

    await revokeCurrentWebDevice("http://api.test", "deskdrop_device=abc");

    expect(calls).toEqual([
      "GET http://api.test/v1/devices",
      "DELETE http://api.test/v1/devices/web-1",
    ]);
  });

  it("no-op without cookie", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await revokeCurrentWebDevice("http://api.test", "");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});