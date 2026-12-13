import { describe, expect, it } from "vitest";
import { deliveryStatus, deviceLabel, formatLastSeen, hostOf, inviteSecondsLeft } from "./format";

describe("deviceLabel", () => {
  it("keeps a given name", () => {
    expect(deviceLabel("Mac", "laptop")).toBe("Mac");
  });
  it("fills empty names", () => {
    expect(deviceLabel("  ", "phone")).toBe("Unnamed phone");
  });
});

describe("hostOf", () => {
  it("parses a host", () => {
    expect(hostOf("https://example.com/x")).toBe("example.com");
  });
});

describe("inviteSecondsLeft", () => {
  it("counts down to zero", () => {
    const now = Date.parse("2026-01-01T00:00:00Z");
    expect(inviteSecondsLeft("2026-01-01T00:03:00Z", now)).toBe(180);
    expect(inviteSecondsLeft("2026-01-01T00:00:00Z", now)).toBe(0);
  });
});

describe("formatLastSeen", () => {
  it("handles missing", () => {
    expect(formatLastSeen(undefined)).toBe("Not seen yet");
  });
});

describe("deliveryStatus", () => {
  it("covers empty, acked, and pending", () => {
    expect(deliveryStatus([])).toBe("No laptop was paired when shared");
    expect(
      deliveryStatus([{ name: "Mac", type: "laptop", acked_at: "2026-01-01T00:00:00Z" }]),
    ).toBe("Opened on Mac");
    expect(deliveryStatus([{ name: "Mac", type: "laptop" }])).toBe("Waiting on Mac");
  });

  it("treats revoked unacked laptops as removed, not waiting", () => {
    expect(deliveryStatus([{ name: "MacBook", type: "laptop", removed: true }])).toBe(
      "Not delivered (MacBook removed)",
    );
    expect(
      deliveryStatus([
        { name: "A", type: "laptop", removed: true },
        { name: "B", type: "laptop", removed: true },
      ]),
    ).toBe("Not delivered (2 Macs removed)");
    expect(
      deliveryStatus([
        { name: "Mac", type: "laptop", acked_at: "2026-01-01T00:00:00Z" },
        { name: "Old", type: "laptop", removed: true },
      ]),
    ).toBe("Opened on Mac");
  });
});
