import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HistoryList } from "./HistoryList";

describe("HistoryList", () => {
  it("shows empty state when there are no links", () => {
    render(<HistoryList links={[]} />);
    expect(screen.getByText(/no links yet/i)).toBeInTheDocument();
  });

  it("shows sender, status, and load more", () => {
    const onLoadMore = vi.fn();
    render(
      <HistoryList
        links={[
          {
            id: "l1",
            url: "https://example.com/v",
            title: "Demo",
            created_at: "2026-06-01T12:00:00Z",
            created_by: { id: "p1", name: "Pixel", type: "phone" },
            deliveries: [{ device_id: "lap", name: "Mac", type: "laptop" }],
          },
        ]}
        hasMore
        onLoadMore={onLoadMore}
      />,
    );
    expect(screen.getByRole("link", { name: /demo/i })).toHaveAttribute("href", "https://example.com/v");
    expect(screen.getByText(/from pixel/i)).toBeInTheDocument();
    expect(screen.getByText(/waiting on mac/i)).toBeInTheDocument();
    screen.getByRole("button", { name: /load more/i }).click();
    expect(onLoadMore).toHaveBeenCalled();
  });
});