import { test } from "vitest";
import { read, root } from "./app-routing-structure-helpers.mjs";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { join } from "node:path";

test("workspace home requires selecting a System before showing Flow and Run surfaces", () => {
  const homePage = read("app/page.tsx");
  const layout = read("app/AppShell.tsx");
  const state = read("app/state.tsx");
  const systemOverviewDashboard = read(
    "components/SystemOverviewDashboard/SystemOverviewDashboard.tsx",
  );
  const systemOverviewSummary = read(
    "components/SystemOverviewDashboard/SystemOverviewSummary.tsx",
  );
  const surface = `${homePage}\n${layout}\n${state}\n${systemOverviewDashboard}\n${systemOverviewSummary}`;
  assert.match(
    surface,
    /ui\.systemsOverview\.eyebrow/,
    "workspace home should lead with a Systems overview dashboard",
  );
  assert.match(
    surface,
    /systems-overview-stats/,
    "home should summarize Systems, Environments, Flows, and setup state",
  );
  assert.match(
    surface,
    /ui\.systemsOverview\.manage/,
    "home should expose a direct management path for disabling Systems",
  );
  assert.match(
    layout,
    /activeSystemId/,
    "layout should derive the active System before showing scoped navigation",
  );
  assert.match(
    layout,
    /systemFlows/,
    "sidebar should link to Flow surfaces under the active System",
  );
  assert.match(
    layout,
    /systemRuns/,
    "sidebar should label Runs as active-System scoped",
  );
  assert.match(
    read("features/system-navigation/system-navigation-slice.ts"),
    /selectedSystemId/,
    "client navigation state should track the selected System context",
  );
  assert.match(
    state,
    /systemSelectionCleared/,
    "workspace changes should clear the client-selected System context",
  );
  assert.doesNotThrow(
    () =>
      statSync(
        join(
          root,
          "app/workspace/[workspaceName]/systems/[systemId]/page.next.tsx",
        ),
      ),
    "the System route module should expose System-scoped workspace routes",
  );
  assert.doesNotMatch(
    homePage,
    /flows=\{flows\}/,
    "workspace home should not pass every workspace Flow into the coverage board",
  );
  assert.doesNotMatch(
    homePage,
    /runs=\{runs\}/,
    "workspace home should not pass every workspace Run into the coverage board",
  );
  assert.doesNotMatch(
    layout,
    /<RunList[\s\S]*flows=\{flows\}[\s\S]*runs=\{runs\}/,
    "sidebar should not pass every workspace Flow and Run into the list",
  );
});
test("workspace home lists the user's Systems as the primary choice", () => {
  const homePage = read("app/page.tsx");
  const homeSystemCards = read("app/home-system-cards.ts");
  const state = read("app/state.tsx");
  const queries = read("app/queries/workspaceData.ts");
  const surface = `${homePage}\n${state}`;
  assert.match(
    homePage,
    /useSystemsQuery\(/,
    "home should load the user's System library through TanStack Query",
  );
  assert.match(
    homePage,
    /useSystemsQuery/,
    "system list should come from persisted workspace settings through the query cache",
  );
  assert.match(
    homePage,
    /systemCards = systemCardsForEnvironments/,
    "home should derive cards from Systems, not only existing Flows",
  );
  assert.match(
    homeSystemCards,
    /environmentCount/,
    "System cards should show available environments for choosing context",
  );
  assert.match(
    homeSystemCards,
    /flowCount/,
    "System cards may summarize scoped Flows after choosing a System",
  );
  assert.match(
    homePage,
    /SystemOverviewDashboard/,
    "home should present Systems as the primary choice",
  );
  assert.match(
    homePage,
    /APP_PATHS\.onboarding/,
    "an empty workspace should enter the dedicated System onboarding flow",
  );
  assert.doesNotMatch(
    state,
    /systemRecords/,
    "app state should not aggregate persisted System data",
  );
  assert.match(
    queries,
    /useCreateSystemMutation\(/,
    "creating a System should persist it through the Registry query mutation",
  );
  assert.doesNotMatch(
    homePage,
    /const systemCards = systemIdsForFlows\(flows\)/,
    "home should not hide Systems that have no Flows yet",
  );
});
test("existing Systems do not show the first-steps onboarding callout", () => {
  const homePage = read("app/page.tsx");
  assert.match(
    homePage,
    /systemCards\.length === 0/,
    "onboarding should be limited to workspaces without Systems",
  );
  assert.match(
    homePage,
    /systemCards\.length === 0 \? \(/,
    "the first-steps callout should be conditionally rendered",
  );
});
