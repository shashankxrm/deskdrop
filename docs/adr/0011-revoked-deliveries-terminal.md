# ADR 0011: Revoked-device deliveries are terminal

## Status

Accepted (roadmap A3)

## Context

History joins deliveries to `devices` without considering `revoked_at`. An unacked delivery to a laptop that was unpaired still showed as “waiting” forever. Retention kept any link with an unacked delivery row, so those links never aged out even though the revoked laptop can never pull ([ADR 0005](0005-cursor-history-ttl.md)).

## Decision

- History sets `"removed": true` on a delivery when its device has `revoked_at` set (unacked or acked).
- Link purge treats only unacked deliveries on **live** laptops as blocking retention; unacked rows for revoked devices do not keep the link.
- Dashboard `deliveryStatus` shows **Not delivered (… removed)** for unacked removed deliveries instead of waiting.

Compatible with ADR 0005: a revoked laptop cannot poll, so those deliveries will never ack.

## Alternatives

- Delete delivery rows on revoke: loses audit trail in history until purge.
- Re-fan-out to a new laptop automatically: surprise opens; out of scope (parking lot catch-up needs ADR 0012).

## Consequences

- Unpairing a Mac with pending links updates history on refresh; old links to revoked-only unacked state can purge after 30 days like fully delivered links.
- Fan-out at share time is unchanged ([ADR 0004](0004-at-least-once-ack.md)).