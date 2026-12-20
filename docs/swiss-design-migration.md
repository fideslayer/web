# Swiss design migration

Web moves from the original dark, rounded, colourful look to the Swiss design: ink on paper, square corners, hairline rules, one accent colour per verdict. This file records the migration. Token names and values stay in `design-system/tokens/`; component behaviour stays in code.

## What changes

| Area | Old design | Swiss design |
| --- | --- | --- |
| Colour | Provisional `web` palette, dark by default | Roles `ink`, `paper`, `muted`, `rule`, `go`, `nogo`, `amber`, `running` (owner-approved 2026-12-09); light and dark both supported |
| Shape | Rounded cards, shadows | Square corners, hairline `rule` borders, no shadow |
| Type | Mixed sizes and weights | The Swiss type scale from generated typography tokens, one body and one code family |
| Status | Coloured pills | Verdict words (GO, NO-GO, NO RUN) in big type, status colour only on the verdict |
| Layout | Cards in a grid | Rows and rules: `MetaRow`, `FactRow`, `IndexRow`, `StepRow`, `FlowLine` |

## Done

- Tokens pinned (#866).
- Atoms and molecules: `TextLink`, `FlowLine`, `StepRow`, `BigFigure`, `QuickAction`, `VideoPlayer`, `MetaRow`, `FactRow`, `IndexRow`, `Chip`, `OptionRow`, `MultiSelect`, `AccessCell`, `AccessTable`, `AgentPrompt`, `PromptPreview`, `WorkspaceScopeRow`.
- Screens: 404, checking session, session expired, authentication failed, Auth0 configuration required, email sign-in and code entry, MCP approval, NO RUN verdict page.

## Still on the old design

Found by scanning every stylesheet on `develop` for Swiss role tokens. A file with none is not migrated.

- App shell and header (`src/app-chrome`, `src/app/AppHeader`, `src/styles*.css`, `src/theme.css`).
- Onboarding (`src/app/onboarding*`).
- System overview dashboard and dynamic dashboard.
- Settings (`SettingsPage`, environment form).
- Run setup (`RunSetupPage`), run detail and run progress.
- Report surface and report detail (`ReportSurface`, `report-detail`).
- Release review, change coverage, confidence speedometer.
- User-facing agent surface.
- Write approval, language toggle, markdown editor, Mermaid flowchart.

## Rules for every slice

1. One slice is one screen or one component family. It stays under 10 files.
2. Use generated `--fl-*` tokens only. No raw colours, no aliases (see `design-system/MIGRATIONS.md`).
3. Reuse a Swiss molecule when one exists. A repeated element becomes a component.
4. Cover light, dark and Hebrew (RTL) in screenshots. Attach the evidence to the PR.
5. Remove the old rules in the same PR. No old and new styles side by side.

## Delivery to production

Each slice ships alone:

1. PR into `develop`, merged by the rein `pr-handling` and `pr-merge` programs.
2. The `develop` push builds the staging image. Check that the staging revision changed.
3. A `release/promote-<date>-web-<sha>` PR from `develop` to `main` carries the same tree. The `Production image` workflow deploys it.
4. Verify production by reading the CSS chunks served at `app.fideslayer.com`.
5. Tick the slice in this file in the next PR.
