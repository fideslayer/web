# New thread header polish

Storybook fixture evidence, not live runtime/deployment proof.

- `before-sidebar-dark.png`: committed #604 baseline (`fda718b2`).
- `sidebar-*`: default and responding fixtures at 360px/1280px viewports.
- `page-*`: owned SDK full-page fixture with matching title/action markup.
- `*-focus.png`: New thread focused; Playwright verified focus and button bounds.
- `*-disabled.png`: responding fixture; Playwright verified the button is disabled.

Light/dark captures set both the shared `data-theme` and Mantine color-scheme
attributes in an isolated browser. Existing chat/composer styling is not part of
this polish. The owned SDK story uses fixture-only messages and no live runtime.

Canonical component/route baselines must be regenerated with the repository
scripts before pushing. Full screenshot validation was paused to avoid contention
with #604's merge gates; these focused captures do not replace pre-push checks.
