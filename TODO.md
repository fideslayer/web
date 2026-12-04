# TODO

## React state management migration

- [ ] Adopt Redux Toolkit as the single opinionated store for client-owned cross-page state.
  - Define feature slices and pre-typed dispatch/selector hooks.
  - Keep TanStack Query as the sole owner of server data and cache lifecycle.
  - Do not copy query results into Redux slices.
  - Keep component-local and URL state outside the global store.
  - Validate API responses, form input, URL parameters, and persisted values with Zod before they enter application state.
  - Migrate one feature at a time and remove superseded state paths rather than maintaining duplicate sources of truth.
  - Add focused tests for slice transitions, query invalidation, runtime validation failures, and the affected browser flows.

The target is compile-time type safety from TypeScript plus runtime validation at every untrusted-data boundary. Redux Toolkit is the opinionated client-state layer; TanStack Query remains the server-state layer.

References:

- [Redux Toolkit TypeScript usage](https://redux-toolkit.js.org/usage/usage-with-typescript)
- [TanStack Query TypeScript](https://tanstack.com/query/latest/docs/framework/react/typescript)
- [Zod](https://zod.dev/)
