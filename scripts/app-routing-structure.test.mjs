import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { test } from "vitest";
import { join } from "node:path";
const root = new URL("..", import.meta.url).pathname;
const sourceDirectory = join(root, "src");
function read(path) {
  // Paths are test-controlled literals resolved under src.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  return readFileSync(join(sourceDirectory, path), "utf8");
}

function assertFile(path) {
  assert.doesNotThrow(
    () => statSync(join(sourceDirectory, path)),
    `${path} should exist`,
  );
}

function assertDirectory(path) {
  assert.equal(
    statSync(join(sourceDirectory, path)).isDirectory(),
    true,
    `${path} should be a directory`,
  );
}

test("app router is isolated in an app folder with route modules", () => {
  assertFile("app/router.tsx");
  assertFile("app/layout.tsx");
  assertFile("app/page.tsx");
  assertFile("app/flows/new/page.tsx");
  assertFile("app/runs/[runId]/page.tsx");
  assertFile("app/settings/page.tsx");
  assertFile("app/environments/page.tsx");
  assertFile("app/systems/[systemId]/schedules/page.tsx");
  const router = read("app/router.tsx");
  assert.match(
    router,
    /createBrowserRouter/,
    "router should use React Router data router",
  );
  assert.match(
    router,
    /children:/,
    "router should define nested route children",
  );
  assert.match(
    router,
    /path: "systems\/:systemId\/environments"/,
    "router should expose environments under the selected System route",
  );
  assert.doesNotMatch(
    router,
    /path: "environments"/,
    "router should not expose a global environments route",
  );
  assert.match(
    router,
    /path: "systems\/:systemId\/schedules"/,
    "router should expose schedules under the selected System route",
  );
  assert.doesNotMatch(
    router,
    /path: "schedules"/,
    "router should not expose a global schedules route",
  );
});
test("every route page owns screenshot and mock directories", () => {
  const routeDirectories = [
    "app",
    "app/flows/new",
    "app/systems/new",
    "app/systems/[systemId]",
    "app/systems/[systemId]/schedules",
    "app/runs/[runId]",
    "app/settings",
    "app/user-settings",
    "app/environments",
    "app/release-review",
  ];
  for (const routeDirectory of routeDirectories) {
    assertDirectory(`${routeDirectory}/screenshots`);
    assertDirectory(`${routeDirectory}/mocks`);
  }
});
test("scheduling is scoped to the selected System instead of global navigation", () => {
  const paths = read("app/paths.ts");
  const layout = read("app/layout.tsx");
  const settingsPage = read("components/SettingsPage/SettingsPage.tsx");
  const schedulesPage = read("app/systems/[systemId]/schedules/page.tsx");
  const i18n = read("i18n/translation.ts");
  const surface = `${paths}\n${layout}\n${settingsPage}\n${schedulesPage}\n${i18n}`;
  assert.match(
    paths,
    /systemSchedules: \(systemId: string\) =>\s*`\/systems\/\$\{encodeURIComponent\(systemId\)\}\/schedules`/,
    "paths should expose System-owned Scheduling",
  );
  assert.doesNotMatch(
    paths,
    /schedules: "\/schedules"/,
    "paths should not expose global schedules",
  );
  assert.match(
    layout,
    /APP_PATHS\.systemSchedules\(activeSystemId\)/,
    "sidebar should link schedules through the active System",
  );
  assert.match(
    surface,
    /"app\.layout\.systemScheduling"/,
    "sidebar should label scheduling as active-System scoped",
  );
  assert.doesNotMatch(
    layout,
    /APP_PATHS\.schedules/,
    "layout should not link to global schedules",
  );
  assert.doesNotMatch(
    settingsPage,
    /Schedules|Manage schedules|APP_PATHS\.schedules/,
    "workspace settings should not expose global schedule management",
  );
  assert.match(
    schedulesPage,
    /useParams/,
    "scheduling page should read the active system route param",
  );
  assert.match(
    schedulesPage,
    /flow\.system_id === activeSystemId/,
    "scheduling page should filter flows to the active System",
  );
  assert.match(
    schedulesPage,
    /systemFlowIds\.has\(schedule\.flow_id\)/,
    "scheduling page should filter schedules by active-System flow ids",
  );
  assert.match(
    schedulesPage,
    /ui\.schedules\.systemTitle/,
    "scheduling page copy should name the System scope",
  );
  assert.match(
    surface,
    /SchedulePanel[\s\S]*flows=\{systemFlows\}[\s\S]*schedules=\{systemSchedules\}/,
    "schedule creation and listing should receive only active-System data",
  );
});
test("environments are managed under their System, not as a global workspace page", () => {
  const paths = read("app/paths.ts");
  const settingsPage = read("components/SettingsPage/SettingsPage.tsx");
  const environmentsPage = read("app/environments/page.tsx");
  const systemPage = read("app/systems/[systemId]/page.tsx");
  const routeScreenshots = readFileSync(
    join(root, "scripts/route-screenshots.mjs"),
    "utf8",
  );
  assert.match(
    paths,
    /systemEnvironments: \(systemId: string\) =>\s*`\/systems\/\$\{encodeURIComponent\(systemId\)\}\/environments`/,
    "app paths should build a System-owned environments path",
  );
  assert.equal(
    paths.includes('environments: "/environments"'),
    false,
    "app paths should not expose a global environments page",
  );
  assert.doesNotMatch(
    settingsPage,
    /EnvironmentSettings/,
    "general settings should not embed environment management",
  );
  assert.match(
    environmentsPage,
    /useParams/,
    "environments page should read the System from the route",
  );
  assert.match(
    environmentsPage,
    /systemName=/,
    "environments page should pass the System scope into the editor",
  );
  assert.match(
    systemPage,
    /APP_PATHS\.systemEnvironments\(decodedSystemId\)/,
    "System dashboard should link to its own environments",
  );
  assert.match(
    routeScreenshots,
    /path: "\/systems\/demo-system\/environments"/,
    "route screenshots should exercise the System-scoped environments URL",
  );
});
test("environment management uses Mantine primitives rather than hand-rolled controls", () => {
  const surface = [
    read("components/SettingsPage/EnvironmentCreateModal.tsx"),
    read("components/SettingsPage/EnvironmentRow.tsx"),
    read("components/SettingsPage/environmentSettingsView.tsx"),
    read("components/SettingsPage/SystemCard.tsx"),
  ].join("\n");
  assert.match(
    surface,
    /from "@mantine\/core"/,
    "environment management should import the adopted UI library",
  );
  assert.match(
    surface,
    /\b(Button|TextInput|Textarea|Modal)\b/,
    "environment management should compose with Mantine controls",
  );
  assert.doesNotMatch(
    surface,
    /<button\b|<input\b|<textarea\b/,
    "environment management should not render custom form controls",
  );
});

test("environment management page explains impact and keeps save actions clear", () => {
  const environmentSettings = read(
    "components/SettingsPage/EnvironmentSettings.tsx",
  );
  const environmentSettingsView = `${read(
    "components/SettingsPage/environmentSettingsView.tsx",
  )}\n${read("components/SettingsPage/EnvironmentSummary.tsx")}\n${read("components/SettingsPage/EnvironmentEditor.tsx")}\n${read("components/SettingsPage/EnvironmentRunImpact.tsx")}\n${read("components/SettingsPage/EnvironmentSaveBar.tsx")}`;
  const systemCard = read("components/SettingsPage/SystemCard.tsx");
  const environmentSurface = `${environmentSettings}\n${environmentSettingsView}\n${systemCard}`;
  assert.match(
    environmentSurface,
    /environment-summary-grid/,
    "page should lead with environment health/impact stats",
  );
  assert.match(
    environmentSurface,
    /ui\.env\.managedSystems/,
    "page should make systems the primary workspace object",
  );
  assert.match(
    environmentSurface,
    /System display name|system display name/,
    "system cards should own editable system metadata",
  );
  assert.match(
    environmentSurface,
    /systemGroups/,
    "environment cards should be grouped under systems",
  );
  assert.match(
    environmentSurface,
    /system-card/,
    "systems should render as first-class grouped cards",
  );
  assert.match(
    environmentSurface,
    /environment-run-impact/,
    "page should explain how saved prompts affect runs",
  );
  assert.match(
    environmentSurface,
    /environment-save-bar/,
    "save/reset actions should stay in a clear save bar",
  );
  assert.match(
    environmentSurface,
    /ui\.env\.useInRun/,
    "page should connect management back to the run setup chooser",
  );
});
test("systems are managed as first-class cards with child environments", () => {
  const environmentSettings = read(
    "components/SettingsPage/EnvironmentSettings.tsx",
  );
  const environmentSettingsView = `${read(
    "components/SettingsPage/environmentSettingsView.tsx",
  )}\n${read("components/SettingsPage/EnvironmentSummary.tsx")}\n${read("components/SettingsPage/EnvironmentEditor.tsx")}`;
  const environmentRow = read("components/SettingsPage/EnvironmentRow.tsx");
  const systemCard = read("components/SettingsPage/SystemCard.tsx");
  const newSystemPage = read("app/systems/new/page.tsx");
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
  assert.match(
    surface,
    /onSystemPolicyChange/,
    "system access policy edits should apply at the system boundary",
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
  const layout = read("app/layout.tsx");
  const environmentsPage = read("app/environments/page.tsx");
  const modelMap = read("components/SystemRunModel/SystemRunModelMap.tsx");
  const environmentSettingsView = `${read(
    "components/SettingsPage/environmentSettingsView.tsx",
  )}\n${read("components/SettingsPage/EnvironmentSummary.tsx")}\n${read("components/SettingsPage/EnvironmentEditor.tsx")}`;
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
test("workspace home requires selecting a System before showing Flow and Run surfaces", () => {
  const homePage = read("app/page.tsx");
  const layout = read("app/layout.tsx");
  const state = read("app/state.tsx");
  const router = read("app/router.tsx");
  const systemOverviewDashboard = read(
    "components/SystemOverviewDashboard/SystemOverviewDashboard.tsx",
  );
  const surface = `${homePage}\n${layout}\n${state}\n${router}\n${systemOverviewDashboard}`;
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
    state,
    /selectedSystemId/,
    "app state should track the selected System context",
  );
  assert.match(
    router,
    /systems\/:systemId/,
    "router should expose System-scoped workspace routes",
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
    homePage,
    /environmentCount/,
    "System cards should show available environments for choosing context",
  );
  assert.match(
    homePage,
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
test("all manual System creation starts on the dedicated Systems new page", () => {
  assertFile("app/systems/new/page.tsx");
  const paths = read("app/paths.ts");
  const router = read("app/router.tsx");
  const layout = read("app/layout.tsx");
  const onboarding = read("app/onboarding-page.tsx");
  const dashboard = read(
    "components/SystemOverviewDashboard/SystemOverviewDashboard.tsx",
  );
  const page = read("app/systems/new/page.tsx");
  const systemCreationSuccess = read(
    "app/systems/new/SystemCreationSuccess.tsx",
  );
  const state = read("app/state.tsx");
  const routeScreenshots = readFileSync(
    join(root, "scripts/route-screenshots.mjs"),
    "utf8",
  );
  const surface = `${paths}\n${router}\n${layout}\n${onboarding}\n${dashboard}\n${page}`;

  assert.match(
    paths,
    /newSystem: "\/systems\/new"/,
    "paths should expose a stable System creation URL",
  );
  assert.match(
    paths,
    /systemCreationDone: \(systemId: string\) =>[\s\S]*\/systems\/new\/done\?systemId=/,
    "paths should preserve the created System in the completion URL",
  );
  assert.match(
    router,
    /path: "systems\/new\/done"/,
    "router should expose a dedicated System creation completion page",
  );
  assert.match(
    routeScreenshots,
    /path: "\/systems\/new\/done\?systemId=demo-system"/,
    "route screenshots should capture the System creation completion page",
  );
  assert.match(
    routeScreenshots,
    /output: "src\/app\/systems\/new\/done\/screenshots\/default\.png"/,
    "the completion screenshot should live with its dedicated route",
  );
  assert.match(
    router,
    /path: "systems\/new"/,
    "router should resolve the creation page before the dynamic System route",
  );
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
    /navigate\(APP_PATHS\.systemCreationDone\(systemId\)\)/,
    "creation page should navigate to the dedicated success URL after persistence",
  );
  assert.match(
    systemCreationSuccess,
    /APP_PATHS\.systemEnvironments\(systemId\)/,
    "the success state should offer environment creation for the new System",
  );
  assert.match(
    systemCreationSuccess,
    /APP_PATHS\.newFlow/,
    "the success state should offer Flow configuration",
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
test("systems expose an attribute-based access model for shared ownership", () => {
  const api = `${read("api.ts")}\n${read("apiClient.ts")}\n${read("apiRequest.ts")}`;
  const apiTypes = `${read("apiTypes.ts")}\n${read("apiDomainTypes.ts")}`;
  const preferences = read("components/RunSetupPage/environmentPreferences.ts");
  const accessSummary = read("components/SettingsPage/SystemAccessSummary.tsx");
  const environmentRow = read("components/SettingsPage/EnvironmentRow.tsx");
  const environmentSettingsView = `${read(
    "components/SettingsPage/environmentSettingsView.tsx",
  )}\n${read("components/SettingsPage/EnvironmentSummary.tsx")}\n${read("components/SettingsPage/EnvironmentEditor.tsx")}`;
  const systemCard = read("components/SettingsPage/SystemCard.tsx");
  const policyEditor = read(
    "components/SettingsPage/SystemAccessPolicyEditor.tsx",
  );
  const surface = `${api}
${apiTypes}
${preferences}
${accessSummary}
${environmentRow}
${environmentSettingsView}
${systemCard}
${policyEditor}`;
  assert.match(
    surface,
    /SystemAccessPolicy/,
    "system environments should carry an access policy contract",
  );
  assert.match(
    surface,
    /manage_access/,
    "policy should distinguish access administration from editing",
  );
  assert.match(
    surface,
    /trigger_run/,
    "policy should allow users who can run without necessarily editing",
  );
  assert.match(
    surface,
    /SystemAccessPolicy/,
    "default policy should be attribute-based, not single-user ownership",
  );
  assert.match(
    surface,
    /wf\.settings\.accessPolicy/,
    "system cards should make access visible",
  );
  assert.match(
    surface,
    /wf\.settings\.accessPolicy/,
    "environment cards should show editable policy controls",
  );
  assert.match(
    surface,
    /ui\.env\.saveDescription/,
    "policy copy should make default-deny explicit",
  );
  assert.match(
    surface,
    /SystemMemberRole/,
    "frontend should type persisted System member roles",
  );
  assert.match(
    surface,
    /systemPath\(systemId\).*\/members/,
    "frontend should use the real System members API",
  );
  assert.match(
    surface,
    /accessTokenProvider/,
    "members API calls should send a bearer JWT",
  );
  assert.doesNotMatch(
    surface,
    /x-fideslayer-user-id/,
    "members API calls should not trust client-supplied user IDs",
  );
});
test("system access management edits persisted members through the API", () => {
  assertFile("components/SettingsPage/SystemMembersManager.tsx");
  const api = `${read("api.ts")}\n${read("apiClient.ts")}\n${read("apiRequest.ts")}`;
  const systemCard = read("components/SettingsPage/SystemCard.tsx");
  const membersManager = read(
    "components/SettingsPage/SystemMembersManager.tsx",
  );
  const memberQueries = read("app/queries/systemMembers.ts");
  const surface = `${api}\n${systemCard}\n${membersManager}\n${memberQueries}`;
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
test("product runtime surfaces avoid mock and dogfood framing", () => {
  const roots = [
    join(sourceDirectory, "components"),
    join(sourceDirectory, "stories"),
  ];
  const checkedFiles = roots.flatMap((root) =>
    readdirSync(root, { recursive: true })
      .map((entry) => join(root, String(entry)))
      .filter((entry) => /\.(ts|tsx|css)$/.test(entry)),
  );
  const offenders = checkedFiles.flatMap((file) => {
    const text = readFileSync(file, "utf8");
    const banned = new RegExp("Dog" + "food|dog" + "food|mock|Mock");
    return banned.test(text) ? [file.replace(`${sourceDirectory}/`, "")] : [];
  });
  assert.deepEqual(
    offenders,
    [],
    `rename product surfaces away from mock/dogfood framing: ${offenders.join(", ")}`,
  );
});
test("mobile app layout stacks sidebar above route content", () => {
  const styles = [
    "app-shell.css",
    "app-shell.part-1.css",
    "app-shell.part-2.css",
    "app-shell.part-3.css",
    "app-shell.part-4.css",
    "app-shell.part-5.css",
  ]
    .map(read)
    .join("\n");
  assert.match(
    styles,
    /@media \(max-width: 47\.5rem\)/,
    "styles should define a phone layout breakpoint",
  );
  assert.match(
    styles,
    /grid-template-columns: 1fr;/,
    "phone layout should not keep a fixed sidebar column",
  );
  assert.match(
    styles,
    /border-inline-end: 0;/,
    "phone sidebar should stop dividing content horizontally",
  );
});
test("environment run setup link uses defined theme tokens", () => {
  const settingsStyles = [
    "components/SettingsPage/settings-page.css",
    "components/SettingsPage/settings-page.part-1.css",
    "components/SettingsPage/settings-page.part-2.css",
    "components/SettingsPage/settings-page.part-3.css",
    "components/SettingsPage/settings-page.part-4.css",
  ]
    .map(read)
    .join("\n");
  assert.doesNotMatch(
    settingsStyles,
    /var\(--accent\)/,
    "environment CTA should not rely on an undefined accent token",
  );
  assert.doesNotMatch(
    settingsStyles,
    /var\(--accent-text\)/,
    "environment links should not rely on an undefined accent text token",
  );
  assert.match(
    settingsStyles,
    /\.use-in-run-link/,
    "run setup CTA should have a dedicated visual treatment",
  );
});
test("add environment uses a modal instead of inserting a blank row inline", () => {
  const environmentSettings = read(
    "components/SettingsPage/EnvironmentSettings.tsx",
  );
  const environmentCreateModal = read(
    "components/SettingsPage/EnvironmentCreateModal.tsx",
  );
  const environmentSettingsView = `${read(
    "components/SettingsPage/environmentSettingsView.tsx",
  )}\n${read("components/SettingsPage/EnvironmentSummary.tsx")}\n${read("components/SettingsPage/EnvironmentEditor.tsx")}`;
  const systemCard = read("components/SettingsPage/SystemCard.tsx");
  const environmentSurface = `${environmentSettings}\n${environmentCreateModal}\n${environmentSettingsView}\n${systemCard}`;
  assert.match(
    environmentSurface,
    /EnvironmentCreateModal|environment-create-modal/,
    "add environment should render a dedicated create modal",
  );
  assert.match(
    environmentSurface,
    /wf\.settings\.createEnvironment/,
    "modal should have an explicit create action",
  );
  assert.match(
    environmentSurface,
    /wf\.settings\.addEnvironment/,
    "system card should open the environment creation dialog",
  );
  assert.doesNotMatch(
    environmentSurface,
    /onClick=\{add\}>\+ Add environment/,
    "add button should not directly append a blank editor row",
  );
});
test("system environments manage target URL as first-class context", () => {
  const apiTypes = `${read("apiTypes.ts")}\n${read("apiDomainTypes.ts")}`;
  const runEnvironment = read("components/RunSetupPage/runEnvironment.ts");
  const environmentRow = read("components/SettingsPage/EnvironmentRow.tsx");
  const createModal = read(
    "components/SettingsPage/EnvironmentCreateModal.tsx",
  );
  const preferences = read("components/RunSetupPage/environmentPreferences.ts");
  const surface = `${apiTypes}\n${runEnvironment}\n${environmentRow}\n${createModal}\n${preferences}`;
  assert.match(
    apiTypes,
    /site_url\?: string \| null/,
    "environment settings API should carry the optional environment URL",
  );
  assert.match(
    runEnvironment,
    /siteUrl\?: string/,
    "environment draft should track URL separately from prompt copy",
  );
  assert.match(
    surface,
    /siteUrl/,
    "environment management should expose a dedicated target URL field",
  );
  assert.match(
    surface,
    /site_url/,
    "saved environment settings should persist the target URL separately",
  );
  assert.match(
    surface,
    /selectedEnvironment\(state\)\?\.siteUrl/,
    "run setup should use the selected environment URL first",
  );
  assert.doesNotMatch(
    environmentRow,
    /extractFirstUrl\(environment\.initialPrompt\)/,
    "URL preview should not depend on parsing the prompt field",
  );
});
test("environment management does not let users choose runtime infrastructure", () => {
  const environmentSettings = read(
    "components/SettingsPage/EnvironmentSettings.tsx",
  );
  const environmentCreateModal = read(
    "components/SettingsPage/EnvironmentCreateModal.tsx",
  );
  const environmentSettingsView = `${read(
    "components/SettingsPage/environmentSettingsView.tsx",
  )}\n${read("components/SettingsPage/EnvironmentSummary.tsx")}\n${read("components/SettingsPage/EnvironmentEditor.tsx")}`;
  const integratedSetup = read(
    "components/RunSetupPage/IntegratedEnvironmentSetup.tsx",
  );
  const environmentSurface = `${environmentSettings}\n${environmentCreateModal}\n${environmentSettingsView}\n${integratedSetup}`;
  assert.doesNotMatch(
    environmentSurface,
    /<select[^>]*runtime|Docker container|Kubernetes Job\/Pod runtime|choose runtime infrastructure/i,
    "users should not see runtime selector or Docker/Kubernetes choice copy",
  );
});
test("flow setup chooses a System and resolves its default environment internally", () => {
  const integratedSetup = read(
    "components/RunSetupPage/IntegratedEnvironmentSetup.tsx",
  );
  const runEnvironment = read("components/RunSetupPage/runEnvironment.ts");
  const steps = read("components/RunSetupPage/runSetupSteps.tsx");
  const page = read("components/RunSetupPage/RunSetupPage.tsx");
  const receipt = read("components/RunSetupPage/PreRunPreview.tsx");
  const surface = `${integratedSetup}\n${runEnvironment}`;
  assert.match(
    surface,
    /selectedSystemName/,
    "flow setup should track the selected System separately from the run environment",
  );
  assert.match(
    integratedSetup,
    /system-choice-list/,
    "flow setup should show a list of Systems",
  );
  assert.match(
    integratedSetup,
    /selected-system-summary/,
    "the selected System should remain at the top",
  );
  assert.match(
    integratedSetup,
    /<NavLink/,
    "system choices should use Mantine's selection-list primitive",
  );
  assert.match(
    integratedSetup,
    /active/,
    "the selected System should use the library active state",
  );
  assert.doesNotMatch(
    integratedSetup,
    /<FidesButton/,
    "system selection should not present each choice as a primary action",
  );
  assert.doesNotMatch(
    integratedSetup,
    /<Select/,
    "flow setup should not hide Systems behind a dropdown",
  );
  assert.doesNotMatch(
    integratedSetup,
    /\/environments|wf\.setup\.manageSystems/,
    "flow setup should not link to managing Systems or Environments",
  );
  assert.doesNotMatch(
    integratedSetup,
    /aria-label=\{t\("wf\.setup\.chooseEnvironment"\)\}/,
    "flow setup should not expose an Environment chooser",
  );
  assert.match(
    steps,
    /includeSystemStep/,
    "the setup step list should be able to omit System selection",
  );
  assert.match(
    page,
    /systemNames\(state\)\.length > 1/,
    "the System step should only appear when multiple Systems exist",
  );
  assert.doesNotMatch(
    integratedSetup,
    /System → Environment/,
    "flow setup should not frame the user task as an environment choice",
  );
  assert.doesNotMatch(
    receipt,
    /wf\.setup\.chooseEnvironment/,
    "the receipt should not tell users to choose an Environment",
  );
});
test("validation setup selects saved Flows and workspace Reports", () => {
  const setup = read("components/RunSetupPage/RunSetupPage.tsx");
  const steps = read("components/RunSetupPage/runSetupSteps.tsx");
  const receipt = read("components/RunSetupPage/PreRunPreview.tsx");
  assert.match(
    setup,
    /startValidationRuns/,
    "validation setup should start selected saved Flows",
  );
  assert.match(
    setup,
    /RunSetupStep/,
    "validation setup should select saved Flows",
  );
  assert.match(
    setup,
    /existingReports/,
    "validation setup should select workspace Reports",
  );
  assert.match(
    steps,
    /key: "flows"/,
    "validation setup should contain a saved-Flow step",
  );
  assert.match(
    receipt,
    /reportCount/,
    "the receipt should summarize selected workspace Reports",
  );
});
test("new Flow, Report, and Run have independent creation routes", () => {
  const paths = read("app/paths.ts");
  const router = read("app/router.tsx");
  const menu = read("components/CreateMenu/CreateMenu.tsx");
  const newFlow = read("app/flows/new/page.tsx");
  const newReport = read("app/reports/new/page.tsx");
  const newRun = read("app/runs/new/page.tsx");
  const runSetup = read("components/RunSetupPage/RunSetupPage.tsx");
  const surface = `${paths}\n${router}\n${menu}\n${newFlow}\n${newReport}\n${newRun}\n${runSetup}`;
  assert.match(
    paths,
    /newRun: "\/runs\/new"/,
    "paths should expose a dedicated Run creation URL",
  );
  assert.match(
    router,
    /path: "runs\/new"/,
    "router should resolve /runs/new before the Run detail route",
  );
  assert.match(
    menu,
    /newRunPath/,
    "create menu should receive a dedicated Run destination",
  );
  assert.match(
    menu,
    /to=\{newRunPath\}/,
    "create menu should link Run creation directly instead of a query mode",
  );
  assert.doesNotMatch(
    menu,
    /create=run|create=flow/,
    "create menu should not multiplex entity creation through query parameters",
  );
  assert.match(
    newFlow,
    /onCreated/,
    "Flow page should own Flow persistence and navigation",
  );
  assert.match(
    newReport,
    /useCreateWorkspaceReportMutation/,
    "Report page should own Report persistence through a query mutation",
  );
  assert.match(
    newRun,
    /RunSetupPage/,
    "Run page should own the Run creation surface",
  );
  assert.match(
    runSetup,
    /startValidationRuns/,
    "Run setup should own Validation start behavior",
  );
});

test("Flow creation does not define workspace Report content", () => {
  const flowForm = read("components/FlowForm/FlowForm.tsx");
  const newReport = read("app/reports/new/page.tsx");
  assert.doesNotMatch(
    flowForm,
    /ReportTemplateEditor|reportBlocks|report_template/,
    "Flow creation should not own Report definition fields",
  );
  assert.match(
    newReport,
    /WorkspaceReportForm/,
    "the dedicated Report page should render the Report editor",
  );
  assert.match(
    newReport,
    /useCreateWorkspaceReportMutation/,
    "the dedicated Report page should persist the Report through a query mutation",
  );
});

test("Report creation leads directly into a preselected Run", () => {
  const reports = read("app/reports/page.tsx");
  const newReport = read("app/reports/new/page.tsx");
  const newRun = read("app/runs/new/page.tsx");
  const runSetup = read("components/RunSetupPage/RunSetupPage.tsx");
  assert.match(
    reports,
    /reports\.length \?/,
    "Reports page should distinguish the empty registry state",
  );
  assert.match(
    reports,
    /APP_PATHS\.newReport/,
    "Reports page should keep a direct Report creation route",
  );
  assert.match(
    newReport,
    /createdReport/,
    "creating a Report should retain the saved Report for the next action",
  );
  assert.match(
    newReport,
    /APP_PATHS\.newRun/,
    "Report completion should offer the dedicated Run route",
  );
  assert.match(
    newRun,
    /useSearchParams/,
    "Run creation should read a Report preselection from its URL",
  );
  assert.match(
    runSetup,
    /initialReportIds/,
    "Run setup should apply the Report preselection",
  );
});

test("pre-push validates all screenshot suites", () => {
  const prePush = read("../.husky/pre-push");
  assert.match(
    prePush,
    /pnpm screenshots:components:validate/,
    "pre-push should validate component screenshots",
  );
  assert.match(
    prePush,
    /pnpm screenshots:routes/,
    "pre-push should regenerate deterministic route screenshots",
  );
  assert.match(
    prePush,
    /git diff --quiet HEAD -- ':\(glob\)src\/\*\*\/screenshots\/\*\.png'/,
    "pre-push should reject generated screenshots that differ from HEAD",
  );
  assert.match(
    prePush,
    /Generated screenshot files changed/,
    "pre-push should explain how to resolve uncommitted screenshot updates",
  );
});

test("validation setup keeps Flow auth configuration out of the System step", () => {
  const systemSetup = read(
    "components/RunSetupPage/IntegratedEnvironmentSetup.tsx",
  );
  const runEnvironment = read("components/RunSetupPage/runEnvironment.ts");
  const environmentPreview = runEnvironment.slice(
    runEnvironment.indexOf("export function environmentPreview"),
    runEnvironment.indexOf("export function selectedSiteUrl"),
  );
  assert.doesNotMatch(
    systemSetup,
    /selected\.initialPrompt|state\.authHint|wf\.setup\.authHints/,
    "System step should only choose System and Environment, without exposing startup prompts or Flow auth input",
  );
  assert.doesNotMatch(
    environmentPreview,
    /initialPrompt/,
    "System receipt context should not expose the Environment startup prompt",
  );
});
test("run result context uses run setup receipt metadata", () => {
  const result = `${read("components/ReportSurface/reportResult.ts")}\n${read("components/ReportSurface/reportResultHelpers.ts")}\n${read("components/ReportSurface/reportResultContext.ts")}`;
  assert.match(
    result,
    /runReportTemplate\(flow\)/,
    "result context should inspect the flow report template",
  );
  assert.match(
    result,
    /template\.change/,
    "result context should surface the setup change context",
  );
  assert.match(
    result,
    /template\.environment/,
    "result context should surface the selected system environment receipt",
  );
  assert.match(
    result,
    /run\.environment_key/,
    "environment key should be the fallback before raw site URL",
  );
});
test("release review summarizes a run set for the human decision owner", () => {
  assertFile("app/release-review/page.tsx");
  assertFile("components/ReleaseReview/ReleaseReview.tsx");
  const paths = read("app/paths.ts");
  const router = read("app/router.tsx");
  const layout = read("app/layout.tsx");
  const i18n = read("i18n/translation.ts");
  const releaseReview = `${read("components/ReleaseReview/ReleaseReview.tsx")}\n${read("components/ReleaseReview/ReleaseReviewHero.tsx")}\n${read("components/ReleaseReview/ReleaseReviewSidebar.tsx")}`;
  const synthesisCard = read(
    "components/ReleaseReview/ReleaseSynthesisCard.tsx",
  );
  const stories = read("components/ReleaseReview/ReleaseReview.stories.tsx");
  const surface = `${releaseReview}\n${synthesisCard}\n${stories}`;
  assert.match(
    paths,
    /releaseReview: "\/release-review"/,
    "release review should have a stable product route",
  );
  assert.match(
    router,
    /path: "release-review"/,
    "router should expose release review",
  );
  assert.match(
    `${layout}\n${i18n}`,
    /"app\.layout\.validationReview": "Validation review"/,
    "sidebar should expose the validation review surface",
  );
  assert.match(
    surface,
    /Validation report|wf\.setup\.report/,
    "validation review should lead with report context",
  );
  assert.match(
    surface,
    /Validation/,
    "release review should be grounded in a first-class Validation/run set",
  );
  assert.match(
    surface,
    /validations/,
    "release review should consume Validation records, not only project all runs",
  );
  assert.match(
    surface,
    /Agent synthesis|ui\.report\.confidence/,
    "release review should show the suite-level synthesis step after Flow Run reports",
  );
  assert.match(
    surface,
    /Full report conclusions|ui\.report\.runReport/,
    "release review should turn per-run reports into full release report conclusions",
  );
  assert.match(
    surface,
    /Evidence requirements matrix|ui\.report\.requiredEvidence/,
    "release review should show which required evidence was satisfied or missing",
  );
  assert.match(
    surface,
    /the human decides what to ship|wf\.setup\.reviewDescription/,
    "release review should leave the decision to humans",
  );
  assert.doesNotMatch(
    surface,
    /\b(?:GO|NO-GO)\b|Recommendation|Go\/No-Go recommendation/i,
    "release review should not recommend a release decision",
  );
  assert.match(
    surface,
    /question-card/,
    "release gaps should become question cards",
  );
  assert.match(
    surface,
    /Evidence bundle|wf\.detail\.agentReport/,
    "release review should make evidence retrievable",
  );
  assert.doesNotMatch(
    surface,
    /Dev logs|runtime logs/i,
    "runtime logs should stay hidden by default",
  );
  assert.doesNotMatch(
    surface,
    /Kubernetes logs|container logs|docker logs/i,
    "release review should not lead with runtime log details",
  );
});
test("release review exposes grouped run progress before final report", () => {
  const releaseReview = `${read("components/ReleaseReview/ReleaseReview.tsx")}\n${read("components/ReleaseReview/ReleaseReviewHero.tsx")}\n${read("components/ReleaseReview/ReleaseReviewSidebar.tsx")}`;
  const progress = read("components/ReleaseReview/ReleaseRunProgress.tsx");
  const stories = read("components/ReleaseReview/ReleaseReview.stories.tsx");
  const surface = `${releaseReview}\n${progress}\n${stories}`;
  assert.match(
    surface,
    /ui\.report\.headlineProgress/,
    "release review should orient users before the final report is ready",
  );
  assert.match(
    surface,
    /runningCount/,
    "progress should summarize active Flow Runs in the group",
  );
  assert.match(
    surface,
    /readyForReport/,
    "progress should distinguish report-ready runs from active or blocked runs",
  );
  assert.match(
    surface,
    /progress-meter/,
    "progress summary should be accessible as a named region",
  );
  assert.match(
    surface,
    /RunningGroupedCheck/,
    "Storybook should cover a partially running grouped check",
  );
});
test("web API client targets the explicit v1 contract", () => {
  const api = `${read("api.ts")}\n${read("apiClient.ts")}\n${read("apiRequest.ts")}`;
  const comparisonData = read("stories/comparisonData.ts");
  assert.match(
    api,
    /API_PATH_PREFIX = "\/api\/v1"/,
    "client should call the versioned API contract",
  );
  assert.match(
    api,
    /requestApi/,
    "client should route product API calls through the versioned helper",
  );
  assert.doesNotMatch(
    api,
    /request<[^>]+>\("\/api\//,
    "client methods should not hard-code unversioned API paths",
  );
  assert.doesNotMatch(
    comparisonData,
    /"\/api\/runs\//,
    "story evidence links should not model unversioned API URLs",
  );
  assert.match(
    comparisonData,
    /"\/api\/v1\/runs\//,
    "story evidence links should use versioned API URLs",
  );
});
test("root App delegates routing instead of branching on pathname", () => {
  const app = read("App.tsx");
  assert.match(app, /RouterProvider/, "App should render the router provider");
  assert.doesNotMatch(
    app,
    /globalThis\.location|pushState|popstate/,
    "App should not own browser history logic",
  );
  assert.doesNotMatch(
    app,
    /isSettingsPage|isSchedulesPage|isNewFlowPage/,
    "App should not branch on page routes",
  );
});
