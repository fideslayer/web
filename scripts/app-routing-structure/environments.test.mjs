import { test } from "vitest";
import { read, root } from "./helpers.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

test("environments are managed as a shared list or under their System", () => {
  const paths = read("app/paths.ts");
  const settingsPage = read("components/SettingsPage/SettingsPage.tsx");
  const environmentsPage = read("app/environments/page.tsx");
  const systemDashboardPaths = read(
    "app/systems/[systemId]/system-dashboard-paths.ts",
  );
  const routeScreenshots = readFileSync(
    join(root, "scripts/route-manifest/route-screenshot-manifest.mjs"),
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
    /systemId=\{systemId\}/,
    "environments page should pass the System scope into the editor",
  );
  assert.match(
    systemDashboardPaths,
    /APP_PATHS\.systemSettings\(systemId\)/,
    "System dashboard configuration should link to scoped Settings",
  );
  assert.match(
    paths,
    /systemSettings: \(systemId: string\) =>\s*`\/systems\/\$\{encodeURIComponent\(systemId\)\}\/settings`/,
    "app paths should build a System-owned settings path",
  );
  assert.match(
    routeScreenshots,
    /path: "\/workspace\/development\/systems\/demo-system\/settings"/,
    "route screenshots should exercise the direct System settings URL",
  );
  assert.match(
    routeScreenshots,
    /path: "\/workspace\/development\/systems\/demo-system\/environments"/,
    "route screenshots should exercise the System-scoped environments URL",
  );
});
test("environment management uses Mantine primitives rather than hand-rolled controls", () => {
  const surface = [
    read(
      "components/SettingsPage/environment-panels/EnvironmentCreateModal.tsx",
    ),
    read("components/SettingsPage/environment-list/EnvironmentRow.tsx"),
    read(
      "components/SettingsPage/environment-editor/environmentSettingsView.tsx",
    ),
    read("components/SettingsPage/environment-list/SystemCard.tsx"),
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
  const environmentSettingsView = read(
    "components/SettingsPage/environment-editor/environmentSettingsView.tsx",
  );
  const environmentEditor = read(
    "components/SettingsPage/environment-editor/environmentSettingsEditor.tsx",
  );
  const environmentRunImpact = read(
    "components/SettingsPage/environment-panels/environmentRunImpact.tsx",
  );
  const environmentSummary = read(
    "components/SettingsPage/environment-panels/environmentSettingsSummary.tsx",
  );
  const systemCard = read(
    "components/SettingsPage/environment-list/SystemCard.tsx",
  );
  const environmentSurface = `${environmentSettings}\n${environmentSettingsView}\n${environmentEditor}\n${environmentRunImpact}\n${environmentSummary}\n${systemCard}`;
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
  assert.match(
    environmentRunImpact,
    /<section\s+className="environment-run-impact"/,
    "run impact must not be an aside: the app shell gives every aside its own grid area and full height",
  );
});
test("environment prompts do not carry access policies", () => {
  const apiTypes = read("apiTypes.ts");
  const preferences = read(
    "components/RunSetupPage/environment-preferences/environmentPreferences.ts",
  );
  const runEnvironment = read("components/RunSetupPage/runEnvironment.ts");
  const receipt = read("components/RunSetupPage/receipt/RunReceiptDetails.tsx");
  const surface = `${apiTypes}
${preferences}
${runEnvironment}
${receipt}`;
  assert.doesNotMatch(surface, /access_policy|accessPolicy|SystemAccessPolicy/);
  assert.match(receipt, /environmentPrompt/);
});
test("environment run setup link uses defined theme tokens", () => {
  const settingsStyles = [
    "components/SettingsPage/settings-page-styles/settings-page.css",
    "components/SettingsPage/settings-page-styles/settings-page.part-1.css",
    "components/SettingsPage/settings-page-styles/settings-page.part-2.css",
    "components/SettingsPage/settings-page-styles/settings-page.part-3.css",
    "components/SettingsPage/settings-page-styles/settings-page.part-4.css",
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
    read("components/SettingsPage/environment-panels/environmentRunImpact.tsx"),
    /<ButtonLink\b/,
    "run setup CTA should use the shared button link",
  );
});
test("add environment uses a modal instead of inserting a blank row inline", () => {
  const environmentSettings = read(
    "components/SettingsPage/EnvironmentSettings.tsx",
  );
  const environmentCreateModal = read(
    "components/SettingsPage/environment-panels/EnvironmentCreateModal.tsx",
  );
  const environmentSettingsView = read(
    "components/SettingsPage/environment-editor/environmentSettingsView.tsx",
  );
  const systemCard = read(
    "components/SettingsPage/environment-list/SystemCard.tsx",
  );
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
test("system environments persist reusable target prompts without execution placement", () => {
  const apiTypes = read("apiTypes.ts");
  const runEnvironment = read("components/RunSetupPage/runEnvironment.ts");
  const environmentRow = read(
    "components/SettingsPage/environment-list/EnvironmentRow.tsx",
  );
  const createModal = read(
    "components/SettingsPage/environment-panels/EnvironmentCreateModal.tsx",
  );
  const surface = `${apiTypes}\n${runEnvironment}\n${environmentRow}\n${createModal}`;
  assert.match(
    apiTypes,
    /RegistryEnvironmentSettings/,
    "environment settings API should derive its reusable prompt contract from Registry",
  );
  assert.match(
    runEnvironment,
    /prompt: string/,
    "environment draft should carry one target prompt",
  );
  assert.doesNotMatch(
    runEnvironment,
    /siteUrl|site_url|initial_prompt/,
    "environment state must not retain URL or legacy prompt fields",
  );
  assert.doesNotMatch(
    surface,
    /runtime:\s*\"(?:docker|kubernetes)\"/,
    "environment management must not encode runtime placement",
  );
});
test("environment management does not let users choose runtime infrastructure", () => {
  const environmentSettings = read(
    "components/SettingsPage/EnvironmentSettings.tsx",
  );
  const environmentCreateModal = read(
    "components/SettingsPage/environment-panels/EnvironmentCreateModal.tsx",
  );
  const environmentSettingsView = read(
    "components/SettingsPage/environment-editor/environmentSettingsView.tsx",
  );
  const integratedSetup = read(
    "components/RunSetupPage/setup-steps/IntegratedEnvironmentSetup.tsx",
  );
  const environmentSurface = `${environmentSettings}\n${environmentCreateModal}\n${environmentSettingsView}\n${integratedSetup}`;
  assert.doesNotMatch(
    environmentSurface,
    /<select[^>]*runtime|Docker container|Kubernetes Job\/Pod runtime|choose runtime infrastructure/i,
    "users should not see runtime selector or Docker/Kubernetes choice copy",
  );
});
