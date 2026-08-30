# Contributing

This repository owns the FidesLayer browser client.

## State management migration

The web client is migrating toward an opinionated state boundary:

- Keep component-owned state in React `useState` or `useReducer`.
- Use Redux Toolkit for client-owned cross-page state and explicit feature transitions.
- Use TanStack Query for server-owned API data, caching, mutations, retries, and invalidation.
- Use the existing Zod dependency to validate API, form, URL, and persisted data at runtime.

Do not duplicate TanStack Query data in Redux. Do not move component-local state into a global store without a cross-feature ownership requirement. Every state value should have one owner.

Until the migration is complete, preserve the existing TanStack Query boundaries and move one feature at a time. New client-owned global state should follow Redux Toolkit conventions rather than introducing another store pattern.

## Verification

Run the baseline checks before opening a pull request:

```sh
pnpm lint
pnpm build
pnpm test
```

Before pushing, run the repository's complete delivery gate:

```sh
.husky/pre-push
```

The hook runs the browser accessibility audit, dead-code analysis, affected-source formatting check, component and route screenshot validation, TypeScript/i18n validation, responsive linting, tests, and the production build. For UI changes, inspect the generated screenshots and include the applicable visual evidence in the pull request.
