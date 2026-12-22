import { test } from "vitest";
import { read, root } from "./helpers.mjs";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { join } from "node:path";

test("flow setup chooses a System and resolves its default environment internally", () => {
  const integratedSetup = read(
    "components/RunSetupPage/setup-steps/IntegratedEnvironmentSetup.tsx",
  );
  const runEnvironment = read("components/RunSetupPage/runEnvironment.ts");
  const steps = read("components/RunSetupPage/setup-steps/runSetupSteps.tsx");
  const page = read("components/RunSetupPage/RunSetupPage.tsx");
  const receipt = read("components/RunSetupPage/receipt/PreRunPreview.tsx");
  const surface = `${integratedSetup}\n${runEnvironment}`;
  assert.match(
    surface,
    /selectedSystemId/,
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
    /systems\.length > 1/,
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
test("run setup creates ready Runs from selected saved Flows", () => {
  const setup = read("components/RunSetupPage/RunSetupPage.tsx");
  const steps = read("components/RunSetupPage/setup-steps/runSetupSteps.tsx");
  const receipt = read("components/RunSetupPage/receipt/PreRunPreview.tsx");
  assert.match(
    setup,
    /runApi\.createRun/,
    "run setup should create selected saved Flows without starting them",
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
  const menu = read("components/CreateMenu/CreateMenu.tsx");
  const newFlow = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page.tsx",
  );
  const newReport = read("app/reports/new/page.tsx");
  const newRun = read("app/runs/new/page.tsx");
  const runSetup = read("components/RunSetupPage/RunSetupPage.tsx");
  const surface = `${paths}\n${menu}\n${newFlow}\n${newReport}\n${newRun}\n${runSetup}`;
  assert.match(
    paths,
    /newRun: "\/runs\/new"/,
    "paths should expose a dedicated Run creation URL",
  );
  assert.doesNotThrow(
    () => statSync(join(root, "app/runs/new/page.next.tsx")),
    "Next should own a dedicated /runs/new route ahead of the Run detail route",
  );
  assert.match(
    menu,
    /newRunPath/,
    "create menu should receive a dedicated Run destination",
  );
  assert.match(
    menu,
    /href=\{newRunPath\}/,
    "create menu should link Run creation directly instead of a query mode",
  );
  assert.doesNotMatch(
    menu,
    /create=run|create=flow/,
    "create menu should not multiplex entity creation through query parameters",
  );
  assert.match(
    newFlow,
    /FlowForm[\s\S]*selectedSystemId=\{decodedSystemId\}/,
    "Flow creation should combine its System context and Goal on the Workspace-scoped route",
  );
  assert.doesNotMatch(
    newFlow,
    /FlowGoalStep/,
    "Flow creation should not split Goal input into a second page",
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
    /runApi\.createRun/,
    "Run setup should create persisted Runs without auto-triggering them",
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
    /reports\.length > 0 \?/,
    "Reports page should distinguish the empty registry state",
  );
  assert.match(
    reports,
    /APP_PATHS\.workspaceNewReport/,
    "Reports page should keep a workspace-scoped Report creation route",
  );
  assert.match(
    newReport,
    /createdReport/,
    "creating a Report should retain the saved Report for the next action",
  );
  assert.match(
    newReport,
    /APP_PATHS\.workspaceNewRun/,
    "Report completion should offer the workspace-scoped Run route",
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

test("validation setup keeps Flow auth configuration out of the System step", () => {
  const systemSetup = read(
    "components/RunSetupPage/setup-steps/IntegratedEnvironmentSetup.tsx",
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
