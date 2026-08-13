import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
function read(path) {
  return readFileSync(join(root, "src", path), "utf8");
}

test("Flow creation is only available from a Workspace and System scoped route", () => {
  const paths = read("app/paths.ts");
  const router = read("app/router.tsx");
  const layout = read("app/layout.tsx");
  const createMenu = read("components/CreateMenu/CreateMenu.tsx");
  const scopedPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page.tsx",
  );
  const goalStep = read("components/FlowForm/FlowGoalStep/FlowGoalStep.tsx");

  assert.match(
    paths,
    /newSystemFlow: \(workspaceId: string, systemId: string\)[\s\S]*\/workspaces\/\$\{encodeURIComponent\(workspaceId\)\}\/systems\/\$\{encodeURIComponent\(systemId\)\}\/flow\/new/,
  );
  assert.doesNotMatch(paths, /\/flows\/new/);
  assert.match(
    router,
    /path: "workspaces\/:workspaceId\/systems\/:systemId\/flow\/new"/,
  );
  assert.doesNotMatch(router, /path: "flows\/new/);
  assert.match(
    layout,
    /APP_PATHS\.newSystemFlow\(selectedWorkspaceId, activeSystemId\)/,
  );
  assert.match(
    layout,
    /workspaces\/:workspaceId\/systems\/:systemId\/flow\/new/,
  );
  assert.match(createMenu, /disabled=\{!newFlowPath\}/);
  assert.match(createMenu, /to=\{newFlowPath \?\? "#"\}/);
  assert.match(scopedPage, /FlowGoalStep systemId=\{decodedSystemId\}/);
  assert.match(goalStep, /useCreateFlowMutation\(\)/);
  assert.match(goalStep, /APP_PATHS\.systemFlows\(flow\.system_id\)/);
});
