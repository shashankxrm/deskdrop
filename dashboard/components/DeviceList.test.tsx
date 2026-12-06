import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DeviceList } from "./DeviceList";

describe("DeviceList", () => {
  it("lists devices, shows this browser, renames, unpairs", () => {
    const onRevoke = vi.fn();
    const onRename = vi.fn();
    render(
      <DeviceList
        onRevoke={onRevoke}
        onRename={onRename}
        devices={[
          { id: "lap-1", name: "Mac", type: "laptop", created_at: "2026-01-01T00:00:00Z" },
          {
            id: "web-1",
            name: "Dashboard",
            type: "web",
            created_at: "2026-01-01T00:00:00Z",
            current: true,
          },
        ]}
      />,
    );
    expect(screen.getByText("Mac")).toBeInTheDocument();
    expect(screen.getByText("This browser")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: /rename/i })[0]);
    const input = screen.getByLabelText(/name for mac/i);
    fireEvent.change(input, { target: { value: "Kitchen Mac" } });
    fireEvent.click(screen.getByRole("button", { name: /^save$/i }));
    expect(onRename).toHaveBeenCalledWith("lap-1", "Kitchen Mac");
    fireEvent.click(screen.getAllByRole("button", { name: /unpair/i })[0]);
    expect(onRevoke).toHaveBeenCalledWith("lap-1");
  });
});