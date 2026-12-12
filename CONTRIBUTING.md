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

## Translations

Each locale lives in `src/i18n/locales/<code>/`, with one JSON file per area. An area is the first two key segments, such as `ui.report` for `ui.report.title`. Areas with fewer than 8 keys merge into the first-segment file, such as `ui.json`.

To add a key, add it to the area file in all four locales (`en`, `es`, `he`, `hi`). Keep the key sorted, and keep the same placeholders as `en`. `src/i18n/locales.test.ts` fails when a file, key, or placeholder differs.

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

The hook runs lint, dead-code analysis, the affected-source formatting check, TypeScript/i18n validation, responsive linting, the production build, and the bundle budget. Tests, browser coverage, the WCAG audit, and component and route screenshot validation run nightly on the self-hosted runner (`.github/workflows/nightly-checks.yml`); run them locally with the `pnpm` scripts when you change UI. For UI changes, inspect the generated screenshots and include the applicable visual evidence in the pull request.

## Navigation, layout, and screenshot baselines

Before moving or removing navigation markup, inspect the layout contract that
the original element provided. Preserve intentional flex growth, auto margins,
grid areas, sticky positioning, and responsive wrapping. Verify desktop and
mobile behavior separately.

For routed UI changes, use the deterministic route suite as the baseline
source:

```sh
pnpm screenshots:routes
```

Screenshot, WCAG audit, component-screenshot, and browser test commands run
inside the pinned Playwright image in `scripts/in-pinned-browser.sh`. Host fonts
and OS rendering do not affect the output, so macOS and Linux produce the same
PNGs. These commands need Docker. If Docker is missing, they stop with an error
and do not skip the check. The image is linux/amd64. On Apple Silicon, Docker
runs it under emulation, so these commands are slower there. Linux arm64 hosts
need qemu binfmt for amd64; the script stops with the install step if it is missing.

To confirm baselines on macOS, run this from the repo root. It must print nothing:

```sh
pnpm screenshots:components:validate && pnpm screenshots:routes && git status --porcelain -- 'src/**/screenshots/*.png' 'app/**/screenshots/*.png'
```

After a rebase or binary screenshot conflict, regenerate the route screenshots,
stage every changed `src/**/screenshots/*.png` baseline, amend the feature
commit, and run the route suite again. The second run must leave no screenshot
diff before the full pre-push gate runs. If pre-push regenerates a baseline,
repeat that sequence rather than bypassing the screenshot check.

Use isolated Playwright for browser verification. Do not use a personal browser
profile for repository QA.
