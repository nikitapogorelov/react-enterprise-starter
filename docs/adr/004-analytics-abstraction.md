# ADR-004: Analytics Abstraction

## Status

Accepted

## Decision

Application code uses an `AnalyticsProvider` interface with identify, page, track, and reset operations. Vendor adapters are selected only in the composition root.

## Consequences

Analytics vendors can be replaced or tested without changing product features. The abstraction also provides one place to redact sensitive properties.
