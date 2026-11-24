import { describe, expect, it } from "vitest";
import { deviceLabel, hostOf } from "./format";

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
