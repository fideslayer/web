import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("workspace names have stable kebab-case URL segments", () => {
  const workspaceUrl = read("auth/workspace-url.ts");

  assert.match(
    workspaceUrl,
    /export function workspaceUrlSegment\(name: string\)/,
    "workspace URL segments should derive from persisted workspace names",
  );
  assert.match(
    workspaceUrl,
    /normalize\("NFKD"\)/,
    "workspace URL segments should normalize user-provided names",
  );
  assert.match(
    workspaceUrl,
    /replace\(\/\[\^a-z0-9\]\+\/g, "-"\)/,
    "workspace URL segments should be kebab-case",
  );
});

test("the app route and shell synchronize the selected workspace with the URL", () => {
  const router = read("app/router.tsx");
  const workspaceNameRouter = read("app/[workspaceName]/router.tsx");
  const layout = [
    read("app/AuthenticatedLayout.tsx"),
    read("app/AppShell.tsx"),
  ].join("\n");
  const workspaceUrlSynchronizer = read("app/WorkspaceUrlSynchronizer.tsx");
  const navbarControls = read("app/NavbarControls.tsx");
  const onboardingPage = read("app/onboarding-page.tsx");
  const systemOverviewDashboard = read(
    "components/SystemOverviewDashboard/SystemOverviewDashboard.tsx",
  );
  const systemCreationDonePage = read(
    "app/[workspaceName]/systems/new/done/page.tsx",
  );
  const workspaceContext = read("auth/workspace-context.tsx");
  const routeScreenshots = readFileSync(
    join(root, "scripts/route-screenshot-manifest.mjs"),
    "utf8",
  );

  assert.match(
    router,
    /\.\.\.workspaceNameRoutes/,
    "the app shell should compose the workspace-name route module",
  );
  assert.match(
    workspaceNameRouter,
    /path: "\/:workspaceName"/,
    "the workspace-name route module should accept a workspace name at the URL root",
  );
  assert.match(
    workspaceNameRouter,
    /element: <AppLayout \/>/,
    "the workspace-name route should keep the app shell page binding",
  );
  assert.match(
    workspaceNameRouter,
    /children: \[[\s\S]*?\{ index: true, element: <HomePage \/> \}[\s\S]*?path: "systems\/new"/,
    "the workspace-name route should keep the home page and scoped System creation bindings",
  );
  assert.match(
    layout,
    /WorkspaceUrlSynchronizer/,
    "the shell should synchronize the route and selected workspace",
  );
  assert.match(
    navbarControls,
    /APP_PATHS\.newSystem\(\s*workspaceUrlSegment/,
    "the navigation-bar Create menu should derive a System creation URL from the selected Workspace",
  );
  for (const [entryPoint, source] of [
    ["onboarding", onboardingPage],
    ["Systems overview", systemOverviewDashboard],
  ]) {
    assert.doesNotMatch(
      source,
      /APP_PATHS\.newSystem\(\)/,
      `${entryPoint} must not link to the legacy global System creation URL`,
    );
    assert.match(
      source,
      /(?:APP_PATHS\.newSystem|NAVIGATION\.createSystem\.href)\(workspaceUrlSegment\(/,
      `${entryPoint} must derive its System creation URL from the selected Workspace`,
    );
  }
  assert.match(
    systemCreationDonePage,
    /useParams<Record<string, string>>\(\)/,
    "the System creation completion page should retain the Workspace route parameter for its fallback",
  );
  assert.doesNotMatch(
    systemCreationDonePage,
    /APP_PATHS\.newSystem\(\)/,
    "the System creation completion fallback must not return to the legacy global route",
  );
  assert.match(
    systemCreationDonePage,
    /APP_PATHS\.newSystem\(workspaceName\)/,
    "the System creation completion fallback should stay in its Workspace URL",
  );
  assert.match(
    routeScreenshots,
    /path: "\/development\/systems\/new"/,
    "route screenshots should exercise workspace-scoped System creation",
  );
  assert.match(
    navbarControls,
    /router\.push\(`\/\$\{workspaceUrlSegment\(workspace\.name\)\}`/,
    "switching workspaces should navigate to the selected workspace URL",
  );
  assert.match(
    workspaceUrlSynchronizer,
    /const isAssistantRoute = pathname === "\/assistant"/,
    "the assistant route should remain available outside a workspace URL",
  );
  assert.match(
    workspaceUrlSynchronizer,
    /!isAssistantRoute/,
    "workspace synchronization should not redirect the assistant route",
  );
  assert.match(
    workspaceUrlSynchronizer,
    /const isLegacySystemCreationRoute = pathname\.startsWith\("\/systems\/new"\)/,
    "the legacy System creation route should be identified for canonicalization",
  );
  assert.match(
    workspaceUrlSynchronizer,
    /\$\{workspacePath\}\$\{pathname\}\$\{search\}\$\{globalThis\.location\.hash\}/,
    "legacy System creation URLs should redirect to the selected Workspace path without losing success parameters",
  );
  assert.doesNotMatch(
    workspaceUrlSynchronizer,
    /!isSystemCreationRoute/,
    "System creation must not be exempted from Workspace URL synchronization",
  );
  assert.match(
    routeScreenshots,
    /path: "\/workspace\/development\/systems\/demo-system\/flow\/new"/,
    "route screenshots should exercise the Workspace-scoped Flow creation page",
  );
  assert.match(
    workspaceNameRouter,
    /path: "flows\/:flowId", element: <FlowPage \/>/,
    "workspace URLs should expose the Flow detail editor",
  );
  assert.match(
    routeScreenshots,
    /path: "\/development\/flows\/flow-demo\?returnTo=/,
    "route screenshots should exercise the workspace-scoped Flow detail editor",
  );
  assert.match(
    workspaceUrlSynchronizer,
    /pathname\.startsWith\("\/flows"\)/,
    "legacy Flow detail URLs should be identified for workspace canonicalization",
  );
});
