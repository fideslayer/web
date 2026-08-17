import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
function read(path) {
  return readFileSync(join(root, "src", path), "utf8");
}

test("System Flow library is available from the Workspace and System scoped route", () => {
  const workspaceRouter = read("app/workspaces/[workspaceId]/router.tsx");

  assert.match(
    workspaceRouter,
    /path: "systems\/:systemId\/flow"/,
    "the System Flow library should resolve the supplied workspace-scoped URL",
  );
  assert.match(
    workspaceRouter,
    /path: "systems\/:systemId\/flow"[\s\S]*element: <HomePage \/>/,
    "the scoped Flow library should render the persisted System Flow view",
  );
});

test("Flow creation is only available from a Workspace and System scoped route", () => {
  const paths = read("app/paths.ts");
  const router = read("app/router.tsx");
  const workspaceRouter = read("app/workspaces/[workspaceId]/router.tsx");
  const layout = read("app/layout.tsx");
  const navbarControls = read("app/NavbarControls.tsx");
  const createMenu = read("components/CreateMenu/CreateMenu.tsx");
  const scopedPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page.tsx",
  );
  const flowForm = read("components/FlowForm/FlowForm.tsx");
  const main = readFileSync(join(root, "src", "main.tsx"), "utf8");

  assert.match(
    paths,
    /newSystemFlow: \(workspaceId: string, systemId: string\)[\s\S]*\/workspaces\/\$\{encodeURIComponent\(workspaceId\)\}\/systems\/\$\{encodeURIComponent\(systemId\)\}\/flow\/new/,
  );
  assert.doesNotMatch(paths, /\/flows\/new/);
  assert.match(
    router,
    /import \{ workspaceRoutes \} from "\.\/workspaces\/\[workspaceId\]\/router"/,
  );
  assert.match(workspaceRouter, /path: "workspaces\/:workspaceId"/);
  assert.match(workspaceRouter, /path: "systems\/:systemId\/flow\/new"/);
  assert.doesNotMatch(router, /path: "flows\/new/);
  assert.match(
    navbarControls,
    /APP_PATHS\.newSystemFlow\(selectedWorkspaceId, activeSystemId\)/,
  );
  assert.match(
    layout,
    /workspaces\/:workspaceId\/systems\/:systemId\/flow\/new/,
  );
  assert.match(createMenu, /disabled=\{!newFlowPath\}/);
  assert.match(createMenu, /to=\{newFlowPath \?\? "#"\}/);
  assert.match(scopedPage, /FlowForm[\s\S]*systemRecords/);
  assert.match(scopedPage, /selectedSystemId=\{decodedSystemId\}/);
  assert.doesNotMatch(scopedPage, /FlowGoalStep/);
  assert.match(flowForm, /useCreateFlowMutation\(\)/);
  assert.match(
    scopedPage,
    /APP_PATHS\.systemFlows\(flow\.system_id \?\? decodedSystemId\)/,
  );
  assert.match(flowForm, /id="flow-system"/);
  assert.match(flowForm, /id="flow-prompt"/);
  assert.match(
    flowForm,
    /notifications\.show\(/,
    "creating a Flow should acknowledge success with a library toast",
  );
  assert.match(
    main,
    /@mantine\/notifications\/styles\.css/,
    "the notification library styles should load once at the app root",
  );
  assert.match(
    main,
    /<Notifications\s*\/>/,
    "the notification library host should render at the app root",
  );
});
