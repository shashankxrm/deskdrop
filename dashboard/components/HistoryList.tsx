import { deliveryStatus, formatWhen, hostOf, senderLabel } from "@/lib/format";
import type { HistoryLink } from "@/lib/api";

type Props = {
  links: HistoryLink[];
  hasMore?: boolean;
  busyMore?: boolean;
  onLoadMore?: () => void;
};

export function HistoryList({ links, hasMore, busyMore, onLoadMore }: Props) {
  if (links.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-line bg-surface/50 px-4 py-8 text-center text-sm text-muted">
        No links yet. Share a URL from the phone to deskdrop.
      </p>
    );
  }
  return (
    <div className="space-y-3">
      <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
        {links.map((l) => (
          <li key={l.id}>
            <a
              href={l.url}
              target="_blank"
              rel="noreferrer"
              className="block px-4 py-3 transition hover:bg-raised"
            >
              <span className="block truncate text-ink">{l.title || l.url}</span>
              <span className="mt-1 block text-xs text-accent">{deliveryStatus(l.deliveries)}</span>
              <span className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted">
                <span>From {senderLabel(l.created_by)}</span>
                <span>{hostOf(l.url)}</span>
                {l.created_at ? <span>{formatWhen(l.created_at)}</span> : null}
              </span>
            </a>
          </li>
        ))}
      </ul>
      {hasMore && onLoadMore ? (
        <button
          type="button"
          disabled={busyMore}
          onClick={onLoadMore}
          className="w-full rounded-md border border-line px-3 py-2 text-sm text-ink transition hover:border-accent disabled:opacity-50"
        >
          Load more
        </button>
      ) : null}
    </div>
  );
}