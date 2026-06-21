# ADR-001: Feature-Sliced Design

## Status

Accepted

## Decision

Organize code into `app`, `pages`, `widgets`, `features`, `entities`, and `shared`. Dependencies move only toward lower layers, and slices publish narrow barrel exports.

## Consequences

Product ownership and dependency direction stay visible as the repository grows. Some small features require more directories and explicit public APIs, but architecture violations become mechanically detectable.
