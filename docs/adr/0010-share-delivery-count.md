# ADR 0010: Share response includes delivery count

## Status

Accepted (roadmap A2)

## Context

`POST /v1/links` always returned 201 on a new share even when fan-out inserted zero `link_deliveries` rows (no laptop on the chain). Clients could only show a generic “queued” message. Android and the dashboard need an honest signal without polling history.

## Decision

- Add `"deliveries": <int>` to the JSON body of `POST /v1/links` on both **201** (new link) and **200** (idempotent replay).
- On create, set the count from the fan-out insert’s `RowsAffected()`.
- On replay, `SELECT count(*) FROM link_deliveries WHERE link_id = $1` (no re-fan-out; [ADR 0004](0004-at-least-once-ack.md)).
- Status codes and idempotency behavior are unchanged; the field is additive.

## Alternatives

- **409 when deliveries = 0**: Rejected — the share row and idempotency contract would be awkward on the phone, and the user would lose the URL they intended to send.
- **Infer from history only**: Extra round-trip and poor share-sheet UX.

## Consequences

- Older clients ignore the new field; Android treats a missing `deliveries` as “unknown” until C1.
- `deliveries` is the count of delivery rows at share time, not a live “opened” count.