# React Router route-module migration

KAN-69 establishes React Router v7 Framework Mode in SPA mode (`ssr: false`).
The current product route tree remains in `src/app/router.tsx` and is rendered by
`src/routes/legacy-router.tsx`, so existing URLs keep their current behavior while
individual route families are migrated incrementally.

## Follow-up route-family migration

1. Add a framework route module below `src/routes/` and register it in
   `src/routes.ts` with `route()` (or a nested route configuration).
2. Move the relevant page component and route-specific boundary into that module.
3. Remove only that URL pattern from `legacyRoutes`; leave unrelated legacy
   routes unchanged.
4. Preserve the root provider ordering: framework root → error boundary → theme,
   query, i18n, Auth0/workspace, agent runtime → routed content.
5. Verify `pnpm test`, `pnpm build`, and the appropriate Storybook, screenshot,
   and a11y scripts before merging.

Do not enable SSR or move auth/API ownership as part of this migration series.
