import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PairPanel } from "./PairPanel";

describe("PairPanel", () => {
  it("starts a new chain", () => {
    const onStart = vi.fn();
    render(<PairPanel onStart={onStart} onJoin={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /start a new pairing/i }));
    expect(onStart).toHaveBeenCalledTimes(1);
  });

  it("prioritizes connecting an existing chain", () => {
    render(<PairPanel onStart={() => {}} onJoin={() => {}} />);
    expect(screen.getByRole("heading", { name: /connect this browser/i })).toBeInTheDocument();
    expect(screen.getByText(/where to get the code/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^connect$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start a new pairing/i })).toBeInTheDocument();
  });

  it("connect stays disabled until the code looks complete", () => {
    const onJoin = vi.fn();
    render(<PairPanel onStart={() => {}} onJoin={onJoin} />);
    const connect = screen.getByRole("button", { name: /^connect$/i });
    expect(connect).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/invite code/i), { target: { value: "abcd-efgh" } });
    expect(connect).toBeEnabled();
    fireEvent.click(connect);
    expect(onJoin).toHaveBeenCalledWith("ABCD-EFGH");
  });
});
