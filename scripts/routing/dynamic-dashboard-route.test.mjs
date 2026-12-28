import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";
import { routes } from "../route-manifest/route-screenshot-manifest.mjs";

const read = (path) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

test("dynamic dashboard is an independent Next client route, not the System page", () => {
  assert.match(
    read("app/dynamic-dashboard/page.next.tsx"),
    /DynamicDashboardClient/,
  );
  assert.match(
    read("app/dynamic-dashboard/DynamicDashboardClient.tsx"),
    /ssr: false/,
  );
  assert.match(
    read("src/next/entry-routes/DynamicDashboardRoute.tsx"),
    /dynamic-dashboard\/DynamicDashboardPage/,
  );
  assert.doesNotMatch(
    read("src/app/systems/[systemId]/page.tsx"),
    /DynamicDashboard|SpatialPluginGrid/,
  );
  assert.match(
    read("src/app/authenticated-shell/WorkspaceUrlSynchronizer.tsx"),
    /pathname === APP_PATHS.dynamicDashboard/,
  );
  assert.match(
    read("src/components/ProfileMenu/ProfileMenu.tsx"),
    /agentRuntimeAvailable \? \(\s*<Menu\.Item component={Link} href={APP_PATHS\.dynamicDashboard}>/,
  );
});

test("empty agent workspace evidence covers default, mobile, expanded and pinned states", () => {
  const captures = routes.filter(
    (route) => route.path === "/dynamic-dashboard",
  );
  assert.ok(captures.some((route) => route.viewport === "mobile"));
  assert.ok(captures.some((route) => route.spatialExpanded));
  assert.ok(captures.some((route) => route.spatialPinned));
  const grid = read("src/app/dynamic-dashboard/DynamicDashboardGrid.tsx");
  assert.match(grid, /plugins={plugins}/);
  assert.match(grid, /blocks = \[\]/);
  assert.ok(
    routes.some(
      (route) => route.path === "/dynamic-dashboard?dashboardFixture=clock",
    ),
  );
  const subscription = read("src/app/dynamic-dashboard/AgentDashboardGrid.tsx");
  assert.match(subscription, /UseAgentUpdate.OnStateChanged/);
  assert.match(subscription, /readDashboard\(agent.state\)/);
  assert.match(grid, /composer: \(context\): ReactNode/);
  assert.match(
    grid,
    /<DashboardAgentScrollGuard context={context}>\s*{children}/,
  );
  const page = read("src/app/dynamic-dashboard/DynamicDashboardPage.tsx");
  assert.match(
    page,
    /LazyUserFacingAgent = lazy\(async \(\) => \{\s*const module =\s*await import\("\.\.\/\.\.\/components\/UserFacingAgent\/UserFacingAgent"\);/,
  );
  assert.match(page, /<LazyUserFacingAgent \/>/);
  assert.match(page, /agentReconnectRequested/);
  assert.doesNotMatch(page, /useSystemsQuery|NativeSelect|DynamicSystemCards/);
  const shell = read("src/app/AppShell.tsx");
  assert.match(
    shell,
    /pathname === APP_PATHS.assistant \|\| isDynamicDashboard/,
  );
  assert.match(shell, /!routeOwnsAgent/);
});
