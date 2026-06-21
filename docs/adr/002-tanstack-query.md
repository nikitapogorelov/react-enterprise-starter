# ADR-002: TanStack Query

## Status

Accepted

## Decision

TanStack Query owns asynchronous server state, cancellation, caching, invalidation, and optimistic mutations.

## Consequences

Server data is not duplicated in Zustand. Entity slices centralize query keys and operations, while pages decide presentation-specific stale and placeholder behavior.
