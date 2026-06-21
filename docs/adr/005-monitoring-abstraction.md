# ADR-005: Monitoring Abstraction

## Status

Accepted

## Decision

Route, React, custom, API, and performance signals flow through a `MonitoringProvider` instead of a vendor SDK.

## Consequences

Console and mock Sentry implementations share one contract. Observability remains available in local development while vendor initialization stays outside business code.
