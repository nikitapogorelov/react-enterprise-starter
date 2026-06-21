# React Enterprise Starter

A production-oriented React 19 reference platform built around a realistic SaaS admin console. It demonstrates explicit ownership, replaceable infrastructure, meaningful failure handling, and automated delivery rather than presenting an unopinionated component template.

## Quick Start

Requirements: Node 24 and npm 11.

```bash
npm ci
npm run dev
```

Sign in with `admin@example.com` / `Admin123!`. The browser uses an in-process MSW backend by default, so no service is required.

| Command                     | Purpose                                                                    |
| --------------------------- | -------------------------------------------------------------------------- |
| `npm run validate`          | Formatting, architecture lint, types, coverage, app build, Storybook build |
| `npm run test:e2e`          | Playwright journeys against the production build                           |
| `npm run storybook`         | Design-system development                                                  |
| `npm run analyze`           | Production build with an interactive bundle report                         |
| `docker compose up --build` | Production-style static server on port 8080                                |

## Architecture

The codebase follows Feature-Sliced Design. Imports flow down through `app → pages → widgets → features → entities → shared`; ESLint enforces the boundary and each slice exposes a focused public `index.ts`.

```mermaid
flowchart TD
  app[app: composition and routing] --> pages[pages: route orchestration]
  pages --> widgets[widgets: product sections]
  widgets --> features[features: user actions]
  features --> entities[entities: domain data and API]
  entities --> shared[shared: platform and design system]
```

TanStack Query owns remote data and cache lifecycles. URL parameters own shareable list state. Zustand is reserved for client session and UI preferences. This prevents server data from being duplicated into a global client store.

## Request And Session Flow

```mermaid
sequenceDiagram
  participant UI
  participant Query as TanStack Query
  participant Domain as Entity API
  participant HTTP as HttpClient
  participant Mock as MSW or remote API
  UI->>Query: request data with AbortSignal
  Query->>Domain: typed operation
  Domain->>HTTP: vendor-neutral request
  HTTP->>Mock: Axios request + bearer token
  alt expired access token
    Mock-->>HTTP: 401
    HTTP->>Mock: one shared refresh request
    HTTP->>Mock: replay original request once
  end
  Mock-->>HTTP: JSON response
  HTTP-->>Domain: runtime-validated contract
  Domain-->>Query: typed data or normalized ApiError
```

The Axios adapter applies access tokens, request cancellation, bounded idempotent retries, single-flight refresh, validation, and normalized errors. Business code depends only on `HttpClient`, so another transport can replace Axios without changing domain behavior.

The demo keeps its access token in memory and an opaque mock refresh credential in `sessionStorage`. A production backend should issue the refresh token through a Secure, HttpOnly, SameSite cookie; the browser mock cannot model that security boundary faithfully.

## Platform Capabilities

- Feature flags expose typed values through `FeatureFlagProvider`; local and mocked LaunchDarkly adapters prove vendor replacement.
- Analytics uses identify/page/track/reset through console, mock Amplitude, or mock PostHog adapters.
- Monitoring captures errors, custom events, and Web Vitals through console or mock Sentry adapters.
- Provider selection is controlled by validated `VITE_*` variables documented in `.env.example`.
- Tokens, passwords, and email properties are redacted from telemetry payloads.
- Error handling covers API mapping, optimistic rollback, route failures, and uncaught React failures.

## Testing Strategy

Vitest covers business rules, stores, transport behavior, providers, and accessible UI interactions. Testing Library plus MSW verifies component and integration behavior against the same contracts as the browser. Playwright covers login/logout, dashboard loading, user search/details, and persisted settings. Coverage gates are 80% for statements, lines, and functions and 75% for branches, excluding generated support files and fixtures.

Storybook documents every shared primitive and its validation, loading, empty, error, disabled, overlay, responsive, and theme states. CI builds Storybook to catch broken documentation alongside application regressions.

## Performance And Delivery

Routes and the adoption visualization are lazy-loaded. Query stale/garbage-collection policies, abort propagation, optimistic cache writes, stable manual chunks, and an optional Rollup visualizer make performance choices observable. CLS, INP, and LCP flow through the monitoring abstraction.

Pull requests must pass formatting, architectural lint, strict types, coverage, application build, Storybook build, and Chromium E2E. Successful `main` builds deploy to GitHub Pages with repository-base/hash routing. Docker uses clean history routing behind an unprivileged Nginx server with SPA fallback, immutable asset caching, security headers, and a health endpoint.

## Decisions

Architectural decisions live in [`docs/adr`](docs/adr): Feature-Sliced Design, TanStack Query, Zustand, analytics abstraction, and monitoring abstraction. See [CONTRIBUTING.md](CONTRIBUTING.md) for change workflow and [SECURITY.md](SECURITY.md) for responsible disclosure.

## License

MIT
