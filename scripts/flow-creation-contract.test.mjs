import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
function read(path) {
  return readFileSync(join(root, "src", path), "utf8");
}

test("Flow creation gives each step a stable, scope-aware route", () => {
  const paths = read("app/paths.ts");
  const router = read("app/router.tsx");
  const startPage = read("app/flows/new/page.tsx");
  const systemPage = read("app/flows/new/system/page.tsx");
  const goalPage = read("app/flows/new/goal/page.tsx");
  const scopedPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page.tsx",
  );
  const systemStep = read(
    "components/FlowForm/FlowSystemStep/FlowSystemStep.tsx",
  );
  const goalStep = read("components/FlowForm/FlowGoalStep/FlowGoalStep.tsx");
  const systemStepStories = read(
    "components/FlowForm/FlowSystemStep/FlowSystemStep.stories.tsx",
  );

  assert.match(
    paths,
    /newFlowSystem: "\/flows\/new\/system"/,
    "paths should expose the System selection step",
  );
  assert.match(
    paths,
    /newFlowGoal: \(systemId: string\)[\s\S]*\/flows\/new\/goal\?systemId=/,
    "paths should preserve the selected persisted System in the goal-step URL",
  );
  assert.match(
    paths,
    /newSystemFlow: \(workspaceId: string, systemId: string\)[\s\S]*\/workspaces\/\$\{encodeURIComponent\(workspaceId\)\}\/systems\/\$\{encodeURIComponent\(systemId\)\}\/flow\/new/,
    "paths should scope Flow creation to its Workspace and System",
  );
  assert.match(
    router,
    /path: "flows\/new\/system"/,
    "router should expose the System selection step",
  );
  assert.match(
    router,
    /path: "flows\/new\/goal"/,
    "router should expose the goal step",
  );
  assert.match(
    router,
    /path: "workspaces\/:workspaceId\/systems\/:systemId\/flow\/new"/,
    "router should expose the canonical Workspace and System scoped Flow route",
  );
  assert.match(
    startPage,
    /Navigate.*APP_PATHS\.newFlowSystem/,
    "the legacy new-flow URL should begin at the first step",
  );
  assert.match(
    systemPage,
    /FlowSystemStep/,
    "the System route should render only the System step",
  );
  assert.match(
    goalPage,
    /FlowGoalStep/,
    "the goal route should render only the goal step",
  );
  assert.match(
    systemStep,
    /APP_PATHS\.newSystemFlow\(selectedWorkspaceId, systemId\)/,
    "System selection should update the canonical scoped Flow URL",
  );
  assert.match(
    scopedPage,
    /FlowGoalStep systemId=\{decodedSystemId\}/,
    "the scoped Flow route should create a Flow for the System from its URL",
  );
  assert.match(
    systemStepStories,
    /SystemScope/,
    "System selection should retain a visual regression fixture for the scoped route",
  );
  assert.match(
    goalStep,
    /useCreateFlowMutation\(\)/,
    "only the final goal step should persist the Flow",
  );
  assert.match(
    goalStep,
    /APP_PATHS\.systemFlows\(flow\.system_id\)/,
    "a created Flow should return to its persisted System scope",
  );
  assert.doesNotMatch(
    systemStep,
    /id="flow-prompt"/,
    "System selection should not collect the goal",
  );
  assert.doesNotMatch(
    goalStep,
    /id="flow-system"/,
    "the goal page should not re-ask for System selection",
  );
});
