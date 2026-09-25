# Agent-owned dashboard

The live route reads the `default` CopilotKit v2 agent using
`UseAgentUpdate.OnStateChanged`. `readDashboard` validates the checkpoint
projection before it reaches the published `spatial-plugin-grid` **0.3.0**.

```json
{
  "dashboard": {
    "version": 1,
    "blocks": [
      { "id": "clock-1", "type": "clock", "home": "11", "timeZone": "UTC" },
      {
        "id": "workspace-systems-1",
        "type": "workspace-systems",
        "home": "12"
      },
      {
        "id": "four-actions-1",
        "type": "four-actions",
        "home": "13",
        "title": "Next step",
        "actions": [
          { "label": "Plan" },
          { "label": "Build" },
          { "label": "Review" },
          { "label": "Ship" }
        ]
      }
    ]
  },
  "writeApproval": {}
}
```

- Block types: `clock` (optional `timeZone`), `workspace-systems` (no settings)
  and `four-actions` (required `title` and exactly four `actions`).
- `four-actions` is the agent's generic four-button tool: `title` (1–60
  characters) is only the panel's accessible name, and each action is
  `{ "label": string }` (1–40 characters, unique, no surrounding whitespace).
  It renders the library's titleless `FourActionGrid`. Choosing an action sends
  its label as the next user message and runs the agent; actions are disabled
  while the agent is running or awaiting approval.
- Homes: `11`, `12`, `13`, `14`, `21`, `22`, `23`, `24`, `31`, `34`.
- IDs and homes must be unique. IDs must be nonempty, have no surrounding
  whitespace, be at most 100 characters, and cannot be inherited Object property names (the published
  grid indexes its size state with object keys).
- `timeZone` is optional: omitted means the viewer's local zone. Configured zones
  must be at most 100 characters and recognized IANA identifiers/aliases by Intl; numeric offsets are not
  accepted. Times come from `Date`, tick every second, and are not live-announced.
- Absent or malformed dashboards render no blocks. Validation is atomic, with
  unknown versions, plugin types, properties, positions and duplicate IDs rejected.
- The projection never writes agent state, including the independent
  `writeApproval` sibling. There is no local storage, prose parsing, keyword
  trigger, frontend tool or product-API layout mutation.
- Runtime tools `dashboard_inspect`, `dashboard_place`, `dashboard_move`, and
  `dashboard_remove` own checkpoint updates and emit AG-UI snapshots. They are
  implemented in the runtime repository, not here.
- Existing New thread clears the SDK's transient state. The runtime retains
  prior checkpoints and restores a selected thread through AG-UI replay.

The grid retains physical columns in RTL. The compact agent occupies 32–33;
expanded/pinned it covers only 22–23 as well. The bottom row reserves enough
height for the real chat. On narrow displays the named, keyboard-focusable grid
viewport scrolls horizontally rather than changing cell identities or covering
ordinary blocks. It initially centers the full-width assistant; side columns
remain reachable by native scrolling. Expansion/pinning and snapshot updates preserve the mounted
agent and draft. Compact mode hides optional suggested prompts, not the agent.

## Plugin folder blueprint

Each dashboard plugin owns a folder under `plugins/` with its implementation,
translations, tests, stylesheet, and grid-definition factory. The following is a
reusable template, not a literal directory listing: replace `plugin-name`,
`PluginComponent`, and `state-name` with the plugin's name, component name, and
meaningful story state name. This folder convention does not add runtime support
for new plugin types; the checkpoint validator must explicitly support each type.

```text
plugins/
└── plugin-name/
    ├── PluginComponent.tsx
    ├── PluginComponent.browser.test.tsx
    ├── PluginComponent.stories.tsx
    ├── screenshots/
    │   └── state-name.png
    ├── plugin-name.translation.ts
    ├── plugin-name.translation.test.ts
    ├── create-plugin-name-plugin.tsx
    └── plugin-name.css
```

The plugin factory owns its grid definition and component wiring.
`DynamicDashboardGrid.tsx` composes supported plugin definitions and imports their
styles through `dynamic-dashboard-grid.css`. Shared state validation, viewport behavior,
and AG-UI integration remain in this parent folder; plugins do not own or mutate
agent checkpoints.

Every plugin directory must include a colocated `*.stories.tsx` story rendering
its real component with the production styles and theme, plus generated PNGs in
its own `screenshots/` directory. Dashboard route images are additional integration
evidence, not a substitute for isolated plugin captures. Give each story a unique,
meaningful state name; the existing `pnpm screenshots:components` producer derives
the filename from that name. Keep screenshots deterministic with explicit fixture
inputs and the shared screenshot harness: fix time and other variable inputs in
fixtures only, and specify relevant locale and timezone settings. Render the real
component without changing its production behavior.

Run `pnpm screenshots:components:validate` and commit the resulting PNGs together
with the story. The checker rejects plugins without indexed stories or any story
without its PNG, coverage requires committed stories and screenshots for every
plugin, and the pre-push guard rejects modified, staged, or untracked plugin PNGs.

Each plugin owns all of its UI copy in `plugin-name.translation.ts` (replace the
template name), including labels, accessibility text, and fallback labels.
Export a key union and a catalog covering every `Locale` with identical keys.
Register each catalog in `plugins/plugin-translations.ts`; the central
`src/i18n/translation.ts` imports that composition, composes every
locale, and includes its keys in `TranslationKey`; components keep using the
shared typed `useTranslation` provider for interpolation and RTL behavior.
Catalogs contain data only and may import shared types with `import type`, never
the provider or plugin components, so composition introduces no runtime cycle.
Do not duplicate plugin copy in shared catalogs. Dashboard shell and navigation
copy stays shared. Colocated tests must cover locale parity, preserved values,
and central composition.

The systems plugin exposes the grid's supported `1x2` vertical expansion where
its home permits it. Compact cells retain native scrolling; expansion is grid UI
state, not a new checkpoint field. Short-viewport browser tests verify the selected
button fits inside the expanded panel on desktop and mobile.

## Selected system context

The `workspace-systems` plugin lists the current workspace's systems from the
authorized `useSystemsQuery` (`['systems', workspaceId]`) and writes the shared
`systemNavigation.selectedSystemId`. `useSelectedSystemContext`, mounted in
`AgentDashboardGrid` (not in the plugin, so collapsing or removing the block keeps
it), registers the selection with `useAgentContext` as
`fideslayer.selected_system` = `{ workspaceId, systemId }`, or `null` when nothing
valid is selected. A selection is honored only while the current workspace's query
has succeeded and lists it; a settled error or missing record clears the stored selection. Pending workspace queries send null context. It is an untrusted hint, never
authorization: the runtime validates it, adds it to that request's system prompt
only, and never persists it.

## Temporary systems picker

The independently validated `dashboardPresentation` checkpoint sibling projects
`{ version: 1, id, type: "systems-picker", workspaceId }` into the library's generic
layout takeover. It does not become a persistent dashboard block. The root agent
opens it through its runtime presentation tool; `fideslayer.current_workspace`
provides an untrusted workspace hint, not authorization.

The host fills cells 11–14 and 21–24 with authorized system actions, 31 with
Previous, and 34 with Next. Chat stays mounted in 32–33. Opening, pagination,
selection and Escape preserve the draft/thread and restore the underlying
plugins' expansion and pin state. Selection sends no synthetic message: only the
next agent request receives the changed selected-system context. The context bar
provides Change, Clear and Return to dashboard.

The authenticated runtime's thread presentation GET, POST `/show` and POST
`/dismiss` own durable visibility. Dismiss requires an instance-matched receipt;
local optimistic hiding rolls back on failure without overwriting newer snapshots.
Scope and operation fences reject late reads or responses after workspace/thread
changes. Manual Change is unavailable while a run is active; selecting or closing
an already-open picker is allowed. Runtime deployment must apply migration
`20260923160000_dashboard_presentation_dismissals.sql` after deploying this Web.

`SystemsPicker*.browser.test.tsx` exercises real SDK transport with fixture HTTP,
including next-request context, pagination, draft identity, pinned geometry,
Escape and late-response fences. `?dashboardFixture=systems-picker` adds separate
desktop/mobile **visual fixture** route captures only in screenshot mode. Neither
is evidence of live model behavior, authentication or database persistence.

## Evidence boundaries

`SelectedSystemContext.browser.test.tsx` and `SelectedSystemRaces.browser.test.tsx`
exercise the real Query/Redux/CopilotKit/HttpAgent request path with fixture HTTP.
They cover desktop/mobile selection, draft preservation and plugin removal,
forged IDs, a 403 after successful selection, refetch deletion, delayed responses
across workspace switches, and foreign-workspace records. These do not establish
live Registry authorization or a live model response. The runtime independently
validates the untrusted context and its product tools enforce access.

The workspace-systems grid stories render the production grid and plugin with
explicitly labeled cached fixture systems, including Hebrew RTL. Isolated states
remain in the block stories; all generated images live in the plugin folder.

`DashboardState.browser.test.tsx` streams real `STATE_SNAPSHOT` SSE bytes through
HttpAgent and CopilotKit; its HTTP runtime is a **protocol fixture**, not a real
Postgres/backend E2E. Clock and geometry tests run in Chromium. Parent delivery
must separately verify the runtime tools and persisted checkpoints end to end.

Storybook and route PNGs are **visual fixtures**. Only a screenshot-mode build
can select `?dashboardFixture=clock`; normal builds ignore this fixture path and
subscribe solely to the runtime. The screenshot harness fixes browser time;
production clocks never use fixed values. The mobile fixture places its clock
at 12 so it and the complete assistant are visible together; desktop uses 11.
Mobile route evidence uses viewport captures because Chromium full-page capture
changes nested horizontal scroll offsets. Bounds are asserted before and after
capture; real SDK tests separately cover all ten occupied homes and pin/expand.
