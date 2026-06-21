# ADR-003: Zustand

## Status

Accepted

## Decision

Use Zustand only for client-owned cross-tree state such as the authenticated user, theme preference, and notification drawer visibility.

## Consequences

Stores remain small and domain-specific. URL state stays shareable, and remote data remains in TanStack Query.
