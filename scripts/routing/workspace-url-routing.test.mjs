import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");
const assertTopFile = (path) =>
  assert.doesNotThrow(() => statSync(join(root, path)), `${path} should exist`);

test("workspace names have stable kebab-case URL segments", () => {
  const workspaceUrl = read("auth/workspace/workspace-url.ts");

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
  const layout = [
    read("app/authenticated-shell/AuthenticatedLayout.tsx"),
    read("app/AppShell.tsx"),
  ].join("\n");
  const workspaceUrlSynchronizer = read(
    "app/authenticated-shell/WorkspaceUrlSynchronizer.tsx",
  );
  const navbarControls = read("app/navbar-controls/NavbarControls.tsx");
  const onboardingPage = read("app/onboarding/onboarding-page.tsx");
  const systemOverviewDashboard = read(
    "components/SystemOverviewDashboard/SystemOverviewDashboard.tsx",
  );
  const systemCreationDonePage = read(
    "app/[workspaceName]/systems/new/done/page.tsx",
  );
  const workspaceContext = read("auth/workspace-context.tsx");
  const routeScreenshots = readFileSync(
    join(root, "scripts/route-manifest/route-screenshot-manifest.mjs"),
    "utf8",
  );

  assertTopFile("app/[workspaceName]/page.next.tsx");
  assertTopFile("app/[workspaceName]/systems/new/page.next.tsx");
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
  assertTopFile("app/[workspaceName]/flows/[flowId]/page.next.tsx");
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
