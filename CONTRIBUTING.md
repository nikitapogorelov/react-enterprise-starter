# Contributing

Use Node 24 and install with `npm ci`. Create focused changes that preserve Feature-Sliced dependency direction and consume slice public APIs.

Before opening a pull request, run:

```bash
npm run validate
npm run test:e2e
```

Commits follow Conventional Commits and are checked by Commitlint. Pre-commit hooks format and lint staged files. Pull requests should describe behavior, test evidence, user-visible impact, and any architecture decision that needs an ADR.
