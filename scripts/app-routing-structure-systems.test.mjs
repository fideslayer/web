import { test } from "vitest";
import { assertFile, read, root } from "./app-routing-structure-helpers.mjs";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";

test("systems are managed as first-class cards with child environments", () => {
  const environmentSettings = read(
    "components/SettingsPage/EnvironmentSettings.tsx",
  );
  const environmentSettingsView = read(
    "components/SettingsPage/environmentSettingsView.tsx",
  );
  const environmentRow = read("components/SettingsPage/EnvironmentRow.tsx");
  const systemCard = read("components/SettingsPage/SystemCard.tsx");
  const newSystemPage = read("app/[workspaceName]/systems/new/page.tsx");
  const surface = `${environmentSettings}\n${environmentSettingsView}\n${systemCard}\n${newSystemPage}`;
  assert.match(
    newSystemPage,
    /wf\.settings\.createSystem/,
    "System creation should have a dedicated page action",
  );
  assert.match(
    surface,
    /wf\.settings\.addEnvironment/,
    "environments should be children of a system card",
  );
  assert.match(
    surface,
    /onSystemRename/,
    "system metadata edits should propagate to child environments",
  );
  assert.doesNotMatch(
    surface,
    /onSystemPolicyChange/,
    "environment prompts must not own a System access-policy editor",
  );
  assert.doesNotMatch(
    environmentRow,
    /System name/,
    "environment rows should no longer own system metadata fields",
  );
});

test("System-scoped pages show an accessible navbar breadcrumb hierarchy", () => {
  const navbarBreadcrumbs = read("app/NavbarBreadcrumbs.tsx");
  const breadcrumbSpec = read("../scripts/breadcrumbs.spec.ts");
  const breadcrumbs = read("app/breadcrumbs.ts");
  assertFile("app/NavbarBreadcrumbs.tsx");
  assertFile("../scripts/breadcrumbs.spec.ts");
  assert.match(
    navbarBreadcrumbs,
    /import \{ Anchor, Breadcrumbs \} from "@mantine\/core";/,
    "navbar breadcrumbs should use Mantine components",
  );
  assert.match(
    navbarBreadcrumbs,
    /<Breadcrumbs[\s\S]*aria-label=/,
    "navbar should expose the breadcrumb landmark",
  );
  assert.match(
    breadcrumbs,
    /paths\.home/,
    "breadcrumb factory should link back to the workspace",
  );
  assert.match(
    breadcrumbs,
    /paths\.system\(activeSystemId\)/,
    "breadcrumb factory should link to the active System",
  );
  assert.match(
    navbarBreadcrumbs,
    /createNavbarBreadcrumbs\(/,
    "navbar should render a route-independent breadcrumb definition",
  );
  assert.match(
    breadcrumbSpec,
    /System-owned Environments breadcrumb trail/,
    "breadcrumb behavior should have a focused spec",
  );
  assert.match(
    breadcrumbs,
    /current: true/,
    "the factory should identify the current breadcrumb",
  );
  assert.match(
    navbarBreadcrumbs,
    /aria-current=\{breadcrumb\.current \? "page" : undefined\}/,
    "the navbar should mark the current breadcrumb programmatically",
  );
});

test("system UI models flows and environments as sibling resources", () => {
  assertFile("components/SystemRunModel/SystemRunModelMap.tsx");
  const paths = read("app/paths.ts");
  const layout = read("app/AppShell.tsx");
  const environmentsPage = read("app/environments/page.tsx");
  const modelMap = read("components/SystemRunModel/SystemRunModelMap.tsx");
  const environmentSettingsView = read(
    "components/SettingsPage/environmentSettingsView.tsx",
  );
  const integratedSetup = read(
    "components/RunSetupPage/IntegratedEnvironmentSetup.tsx",
  );
  const surface = `${layout}\n${environmentsPage}\n${modelMap}\n${environmentSettingsView}\n${integratedSetup}`;
  assert.match(
    paths,
    /systemFlows: \(systemId: string\) =>\s*`\/systems\/\$\{encodeURIComponent\(systemId\)\}\/flows`/,
    "paths should expose System-owned Flows",
  );
  assert.match(
    paths,
    /systemEnvironments: \(systemId: string\) =>\s*`\/systems\/\$\{encodeURIComponent\(systemId\)\}\/environments`/,
    "paths should expose System-owned Environments",
  );
  assert.match(
    paths,
    /systemRun: \(systemId: string, runId: string\)/,
    "paths should expose System-scoped Runs",
  );
  assert.match(
    surface,
    /ui\.model\.title|System owns Flows and Environments/,
    "UI should say System is the parent scope",
  );
  assert.match(
    surface,
    /ui\.model\.title|System owns Flows and Environments/,
    "page copy should avoid nesting Flows under Environments",
  );
  assert.match(
    surface,
    /selectedSystemName|selectedEnvironment/,
    "UI should keep execution context explicit",
  );
  assert.match(
    surface,
    /selectedSystemName/,
    "run setup should keep the selected System explicit",
  );
  assert.match(
    surface,
    /Flow belongs to a System|selectedSystemName/,
    "run setup should keep Flows reusable within their System",
  );
  assert.doesNotMatch(
    surface,
    /environments → flow bundles/,
    "sidebar should not imply Environment owns Flows",
  );
});
test("all manual System creation starts on the dedicated Systems new page", () => {
  assertFile("app/[workspaceName]/systems/new/page.tsx");
  const paths = read("app/paths.ts");
  const layout = read("app/AppShell.tsx");
  const onboarding = read("app/onboarding-page.tsx");
  const dashboard = read(
    "components/SystemOverviewDashboard/SystemOverviewDashboard.tsx",
  );
  const page = read("app/[workspaceName]/systems/new/page.tsx");
  const systemCreationSuccess = read(
    "app/[workspaceName]/systems/new/SystemCreationSuccess.tsx",
  );
  const state = read("app/state.tsx");
  const routeScreenshots = readFileSync(
    join(root, "scripts/route-screenshot-manifest.mjs"),
    "utf8",
  );
  const assertTopFile = (path) =>
    assert.doesNotThrow(
      () => statSync(join(root, path)),
      `${path} should exist`,
    );
  const surface = `${paths}\n${layout}\n${onboarding}\n${dashboard}\n${page}`;

  assert.match(
    paths,
    /newSystem: ":workspaceName\/systems\/new"/,
    "paths should expose a workspace-scoped System creation URL",
  );
  assert.match(
    paths,
    /systemCreationDone: \([\s\S]*workspaceName: string,[\s\S]*systemId: string,[\s\S]*\/systems\/new\/done\?systemId=/,
    "paths should preserve the workspace and created System in the completion URL",
  );
  assertTopFile("app/[workspaceName]/systems/new/done/page.next.tsx");
  assert.match(
    routeScreenshots,
    /path: "\/development\/systems\/new\/done\?systemId=demo-system&alreadyExisted=true"/,
    "route screenshots should capture the idempotent System creation result",
  );
  assert.match(
    routeScreenshots,
    /path: "\/development\/systems\/new\/done\?systemId=demo-system"/,
    "route screenshots should capture the System creation completion page",
  );
  assert.match(
    routeScreenshots,
    /output: "app\/\[workspaceName\]\/systems\/new\/done\/screenshots\/default\.png"/,
    "the completion screenshot should live with its dedicated route",
  );
  assertTopFile("app/[workspaceName]/systems/new/page.next.tsx");
  assert.match(
    surface,
    /APP_PATHS\.newSystem/,
    "every manual System creation action should link to the shared creation page",
  );
  assert.doesNotMatch(
    layout,
    /SystemCreateModal|systemCreateOpen|createSystemFromMenu/,
    "the app shell should not keep a second System creation flow",
  );
  assert.match(
    page,
    /System display name|wf\.settings\.systemName/,
    "creation page should ask only for the System name",
  );
  assert.doesNotMatch(
    page,
    /First environment name|Target URL|Initial prompt/,
    "creation page should not ask for Environment details",
  );
  assert.match(
    page,
    /createSystem\(draft\)/,
    "creation page should persist the System before presenting next steps",
  );
  assert.match(
    page,
    /systemCreationDone\([\s\S]*workspaceUrlSegment\(selectedWorkspace\.name\),[\s\S]*result\.systemId,[\s\S]*result\.alreadyExisted/,
    "creation page should preserve workspace and idempotent result in the dedicated success URL",
  );
  assert.match(
    systemCreationSuccess,
    /ui\.system\.alreadyExists/,
    "the completion page should clearly present existing Systems as a success",
  );
  assert.match(
    systemCreationSuccess,
    /APP_PATHS\.systemEnvironments\(systemId\)/,
    "the success state should offer environment creation for the new System",
  );
  assert.match(
    systemCreationSuccess,
    /workspaceIdForRoute\([\s\S]*workspaceName,[\s\S]*workspaces,[\s\S]*\)/,
    "the success state should resolve the Workspace encoded in its completion route",
  );
  assert.match(
    systemCreationSuccess,
    /newSystemFlowPath\([\s\S]*workspaceName,[\s\S]*workspaceId,[\s\S]*systemId/,
    "the success state should offer Flow configuration in the completion route's named Workspace",
  );
  assert.match(
    layout,
    /isNewSystemPage/,
    "the shell should not treat the static creation route as a selected System",
  );
  assert.doesNotMatch(
    state,
    /environmentName|siteUrl|initialPrompt/,
    "System creation should not require Environment fields",
  );
});
test("system access management edits persisted members through the API", () => {
  assertFile("components/SettingsPage/SystemMembersManager.tsx");
  const api = read("apiSystems.ts");
  const apiClient = read("apiClient.ts");
  const systemCard = read("components/SettingsPage/SystemCard.tsx");
  const membersManager = read(
    "components/SettingsPage/SystemMembersManager.tsx",
  );
  const memberQueries = read("app/queries/systemMembers.ts");
  const surface = `${api}\n${apiClient}\n${systemCard}\n${membersManager}\n${memberQueries}`;
  assert.match(
    surface,
    /SystemMembersManager/,
    "system cards should render a real members manager",
  );
  assert.match(
    surface,
    /api\.listSystemMembers/,
    "members manager should load persisted members",
  );
  assert.match(
    surface,
    /api\.upsertSystemMember/,
    "members manager should add or update persisted roles",
  );
  assert.match(
    surface,
    /api\.removeSystemMember/,
    "members manager should remove persisted members",
  );
  assert.match(
    surface,
    /Manage members|wf\.settings\.accessPolicy/,
    "UI should expose a clear member-management control",
  );
  assert.match(
    surface,
    /owner|manager|viewer/,
    "UI should expose the persisted role choices",
  );
  assert.match(
    surface,
    /accessTokenProvider/,
    "members API calls should carry the current JWT",
  );
});
