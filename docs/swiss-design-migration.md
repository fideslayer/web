# Swiss design migration

Web moves from the original dark, rounded, colourful look to the Swiss design: ink on paper, square corners, hairline rules, one accent colour per verdict. This file records the migration. Token names and values stay in `design-system/tokens/`; component behaviour stays in code.

## What changes

| Area   | Old design                                 | Swiss design                                                                                                                       |
| ------ | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Colour | Provisional `web` palette, dark by default | Roles `ink`, `paper`, `muted`, `rule`, `go`, `nogo`, `amber`, `running` (owner-approved 2026-12-09); light and dark both supported |
| Shape  | Rounded cards, shadows                     | Square corners, hairline `rule` borders, no shadow                                                                                 |
| Type   | Mixed sizes and weights                    | The Swiss type scale from generated typography tokens, one body and one code family                                                |
| Status | Coloured pills                             | Verdict words (GO, NO-GO, NO RUN) in big type, status colour only on the verdict                                                   |
| Layout | Cards in a grid                            | Rows and rules: `MetaRow`, `FactRow`, `IndexRow`, `StepRow`, `FlowLine`                                                            |

## Done

- Tokens pinned (#866).
- Atoms and molecules: `TextLink` (#868), `FlowLine` and `StepRow` (#870), `BigFigure` and `QuickAction` (#869), `VideoPlayer` (#871), `MetaRow`, `FactRow` and `IndexRow` (#873), `Chip`, `OptionRow` and `MultiSelect` (#876), `AccessCell` and the access table (#877), `AgentPrompt` and `PromptPreview` (#872), `WorkspaceScopeRow` (#878), `Disclosure` (#875).
- Screens: 404 (#805), checking session (#806), session expired (#809), authentication failed (#844), Auth0 configuration required (#832), email sign-in (#886), email code entry (#881, #882), MCP approval (#807), NO RUN verdict page (#905).
- Theme and language toggles (#1231).
- Status line: `StatusLine` (#1235).
- Write approval recovery alert: `WriteApprovalRecovery` (#1238).
- Flow reference suggestions in the markdown editor: `flow-reference-autocomplete.css` (#1242).
- Home callout on the workspace home: `HomeCallout` (#1244).
- Evidence gap callout in the report surface: `EvidenceGapCallout` (#1246).
- Confidence speedometer callout and context card: `ConfidenceSpeedometer` callout and context card (#1248).
- Confidence speedometer dial, needle, hub and bands: `confidence-speedometer.part-3.css` (#1264). Dead `gauge-needle.css` and `bands.css` deleted.
- Write approval card and mixed-batch warning: `WriteApproval` (#1251). Action buttons stay on the old design.
- Markdown editor toolbar and text area: `markdown-editor.css` (#1253). Flow reference suggestions stay as in #1242.
- Change coverage rows: `ChangeCoverageRowItem` and `change-coverage.css` (#1255). Shrunk to the rows to stay under 10 files: the empty state, run-start alert and summary chips stay on the old design.
- Settings environment form: `EnvironmentRow`, `environment-form-surface.css`, save bar and form rules (#1257). The dead `environment-form.css` chain stays as is.
- Settings system members: the members manager, member rows, buttons and error text in `system-members.css`, and the access chip in `system-settings.part-2.css` (#1262). The dead duplicates `access.css` and `members.css` are deleted. The `SystemMembers` stories move to `SystemMembers.stories.tsx`.
- Run setup wizard, stepper and environment picker: the stepper, receipt checklist, wizard panel, wizard buttons, environment select and preview, flow bundle rows and run receipt in `run-setup.part-1.part-a.css`, `run-setup.part-1.part-b.css` and `run-setup.part-2.part-a.css`, plus the picker's Paper radius in `IntegratedEnvironmentSetup.tsx` (#1266). The dead `wizard.css` and `system-environment-picker.css` are deleted. A done step keeps the check glyph: there is no `Done` translation key yet.
- Report metrics and report shell: the verdict shell, hero and verdict words in `report-result.part-1.part-a.css`, the metric rows, trust bar and progress in `report-result.part-1.part-b.css`, and the metric spinner in `report-result.part-2.part-a.a.css` (#1269). The dead duplicates `metrics.css` and `report-shell.css` are deleted. The `ReportSurface` light, dark and Hebrew screenshots are regenerated; the other story screenshots stay until the nightly run. The disclosure and retry rules in `report-result.part-2.part-a.a.css` keep their old radius, uppercase and legacy tokens until #1270.
- Run progress in the release review: the meter, metric rows and run list in `release-run-progress.css` (#1272). Rows are text steps with hairline rules; status colour only on the glyph. The dead `overview.css` duplicate is deleted. `ReleaseRunProgress` light, dark and Hebrew screenshots are added and the `ReleaseReview` report-ready and running-grouped-check screenshots are regenerated. The rest of the release review (hero, verdict pills, decision and coverage cards, side rail) stays on the old design.
- Agent surface header: the mark, the status pill and dot in `agent-surface-header.css` (#1275). The agent surface is behind the `userFacingAgentEnabled` feature flag, so its screens are not on the live site; the `UserFacingAgentHeader` light, dark, Hebrew and 390 px stories prove the change. The dead `agent-surface-status-and-container.css` status and description duplicates are deleted. The chat, suggestions, composer and new-thread button stay on the old design.
- Run detail artifacts: the evidence summary, artifact rows, action links and details disclosure in `run-detail-artifacts.part-a.css` and `run-detail-artifacts.part-b.css` (#1277). Rows are hairline-separated text rows; status colour is text colour on the status word only. The `RunArtifacts` story is shown in light, dark and Hebrew, and measures with no overflow at 390 px. Shrunk to this one component to stay within the 10-file limit: `RunProgressCard` (`run-progress-card.part-a.css`, `run-progress-card.part-b.css`) stays on the old design.
- Run progress card: the card, header and state word in `run-progress-card.part-a.css` and the steps in `run-progress-card.part-b.css` (#1279). Steps are numbered text rows with hairline rules; status colour is text colour on the state word only. The `RunProgressCard` light, dark and Hebrew stories are added, and the `RunDetail` live progress, loaded, partial and archived screenshots are regenerated because they show the card. The slice is alone: `SystemOverviewDashboard` stays on the old design, since the PR is already at 11 files. The 390 px check shows no overflow.
- App chrome: the loading skeleton bars in `app-frame-shell.css` (the server-rendered first paint) and the auth inbox links in `app-shell-auth-inbox.css` (#1283). Skeleton bars are square rule-coloured bars with no radius. The `AppFrameShell` light, dark and Hebrew stories are added. The auth inbox links have no caller in `src`, so their rules change without a screenshot. The top navbar, profile menu and `app-shell.part-2.css` stay on the old design: their rules show on every route. The 390 px check covers the stories only; the live routes are not verified, because the dev server has no backend API and the home and system pages stay on their loading and "could not be loaded" states.
- Settings alerts and account danger zone: the error alert, success text, danger card, danger button and delete confirmation in `settings-page.part-4.css` (#1286). Errors are nogo text with no box, as in `system-members.css`. The danger button is an outlined nogo button on paper, not a filled one. The dead `settings-actions.css` duplicate is deleted. The user settings danger zone sits below the 700 px story frame, so `SettingsPage` gets `DangerZone`, `DangerZoneDark` and `DangerZoneHebrew` stories. The `.settings-card` radius in `settings-page.part-1.css` stays on the old design: the danger card overrides its radius and background locally. The 390 px check covers the Settings stories and shows no overflow. The global `.settings-error`, `.success` and danger rules also reach two callers with no story and no screenshot: the system delete card and the token access capability card. The environment editor error alert already has a Swiss override in `environment-form-surface.css`, so it does not change.
- Dead stylesheet removal: 18 stylesheets that no file imports or references are deleted (#1288). They sit in `src/styles/app-pages`, `src/styles/report-views`, `src/styles/report-chrome` (`report-artifacts.css`, `report-detail-shell.css`, `report-actions.css`) and `src/unimported-styles`. Proof: the production Next build emits byte-identical CSS (53 files) on `develop` and on the branch. No look changes, so no screenshots. The live-only scan rule and counts are in the next section.
- Dead stylesheet removal, second slice: 11 unreferenced stylesheets are deleted (#1292). They sit in `src/components/SettingsPage` (`environment-actions.css`, `settings-shell.css`, `cards.css`, `environment-overview.css`), `src/components/ReleaseReview` (`decision.css`, `side-rail.css`), `src/components/ConfidenceSpeedometer` (`gauge-shell.css`, `context.css`), `src/components/ReportSurface/context.css` and `src/app/styles` (`choices.css`, and `onboarding-note-icon.css`, which only `choices.css` imported). `app-error-boundary.css` stays: `app/layout.next.tsx` and `pages/_app.next.tsx` import it. Proof: the production Next build emits byte-identical CSS (53 files) on `develop` and on the branch. No look changes, so no screenshots.
- Dead stylesheet removal, third slice: 12 unreferenced stylesheets are deleted (#1300). They are the `evidence.css` and `environment-form.css` chains (three files each), `src/components/RunSetupPage/layout.css`, `src/components/ConfidenceSpeedometer` (`page.css`, `callout.css`, `gauge-visual.css`), `src/styles-global.css` and `src/report-agent-outcomes.css`. Proof: the production Next build emits byte-identical CSS (53 files) on `develop` and on the branch. No look changes, so no screenshots.

## Still on the old design

Scan rule: a live `.css` file under `src/` that contains `border-radius` and no role token (`--fl-color-ink`, `--fl-color-paper`, `--fl-color-muted`, `--fl-color-rule`, `--fl-color-go`, `--fl-color-nogo`, `--fl-color-amber`, `--fl-color-running`) is not migrated. A file is live when code imports its path by an exact path (such as `"./run-setup.css"` in `RunSetupPage.tsx`; a plain basename substring match is not enough), or when a live stylesheet imports it, transitively. Area: the folder under `src/components`, `src/styles` or `src/app` that holds the file; a file in another top-level folder counts under that folder's name. Dead files do not count: they are removed, not migrated. The dead-file removal PRs deleted 41 unreferenced stylesheets (#1288, the second slice and the third slice). Eight more dead stylesheets remain and are not yet deleted: `src/app/actions.css`, `src/app/layout.css`, `src/app/responsive.css`, and `responsive.css` in `src/components/ConfidenceSpeedometer`, `ReleaseReview`, `ReportSurface`, `RunSetupPage` and `SettingsPage`. No file imports them. They are removed in a later PR. Measured after the third slice, 37 files. Current per-area counts:

- UserFacingAgent 5, app-shell 4, report-detail 4, ReleaseReview 3, `src/styles` (files directly in it) 3, onboarding 2, ConfidenceSpeedometer 2, RunSetupPage 2, SystemOverviewDashboard 2.
- One file each: dynamic-dashboard, auth, error-screens (`src/error-screens`), HelpTooltip, MermaidFlowchart, PlanImportView, ReportSurface, ReportTemplateEditor, SystemRunModel, WorkspaceReportForm.
- SettingsPage has no live file that matches the rule: its live stylesheets all carry role tokens.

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
