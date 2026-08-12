import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
function read(path) {
  return readFileSync(join(root, "src", path), "utf8");
}

test("Flow creation gives each step a stable, deep-linkable route", () => {
  const paths = read("app/paths.ts");
  const router = read("app/router.tsx");
  const startPage = read("app/flows/new/page.tsx");
  const systemPage = read("app/flows/new/system/page.tsx");
  const goalPage = read("app/flows/new/goal/page.tsx");
  const systemStep = read(
    "components/FlowForm/FlowSystemStep/FlowSystemStep.tsx",
  );
  const goalStep = read("components/FlowForm/FlowGoalStep/FlowGoalStep.tsx");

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
    /APP_PATHS\.newFlowGoal\(systemId\)/,
    "System selection should advance to the goal route",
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
