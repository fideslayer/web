import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
function read(path) {
  // Paths are fixed repository-local fixtures.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  return readFileSync(join(root, "src", path), "utf8");
}

test("System Flow library is available from the Workspace and System scoped route", () => {
  const workspaceRouter = read("app/workspaces/[workspaceId]/router.tsx");
  const systemRouter = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/router.tsx",
  );
  const flowPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/page.tsx",
  );

  assert.match(
    workspaceRouter,
    /import \{ systemRoutes \} from "\.\/systems\/\[systemId\]\/router"/,
    "the workspace router should compose the System-owned route module",
  );
  assert.match(
    workspaceRouter,
    /\.\.\.systemRoutes/,
    "the workspace router should register System-owned routes",
  );
  assert.match(
    systemRouter,
    /path: "systems\/:systemId"/,
    "the System route module should own the workspace-scoped System URL prefix",
  );
  assert.match(
    systemRouter,
    /path: "flow"[\s\S]*element: <SystemFlowPage \/>/,
    "the System Flow library should resolve the supplied workspace-scoped URL",
  );
  assert.match(
    flowPage,
    /export function SystemFlowPage\(\)/,
    "the System Flow page should be owned by its route directory",
  );
  assert.match(
    flowPage,
    /<HomePage \/>/,
    "the route page should reuse the persisted System-filtered Flow view",
  );
});

test("Flow creation is only available from a Workspace and System scoped route", () => {
  const paths = read("app/paths.ts");
  const router = read("app/router.tsx");
  const workspaceRouter = read("app/workspaces/[workspaceId]/router.tsx");
  const workspaceSystemRouter = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/router.tsx",
  );
  const layout = [read("app/layout.tsx"), read("app/AppShell.tsx")].join("\n");
  const navbarControls = read("app/NavbarControls.tsx");
  const flowNavigation = read("app/flow-navigation.ts");
  const createMenu = read("components/CreateMenu/CreateMenu.tsx");
  const scopedPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page.tsx",
  );
  const flowForm = read("components/FlowForm/FlowForm.tsx");
  const flowCreationNavigation = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/flowCreationNavigation.ts",
  );
  // The main entrypoint is a fixed repository-local fixture.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const main = readFileSync(join(root, "src", "main.tsx"), "utf8");
  const clientProviders = read("next/ClientProviders.tsx");

  assert.match(
    paths,
    /newSystemFlow: \(workspaceId: string, systemId: string\)[\s\S]*\/workspaces\/\$\{encodeURIComponent\(workspaceId\)\}\/systems\/\$\{encodeURIComponent\(systemId\)\}\/flow\/new/,
  );
  assert.match(
    paths,
    /newWorkspaceFlow: \(workspaceName: string, systemId: string\)[\s\S]*\/workspace\/\$\{encodeURIComponent\(workspaceName\)\}\/systems\/\$\{encodeURIComponent\(systemId\)\}\/flow\/new/,
  );
  assert.doesNotMatch(paths, /\/flows\/new/);
  assert.match(
    router,
    /import \{ workspaceRoutes \} from "\.\/workspaces\/\[workspaceId\]\/router"/,
  );
  assert.match(workspaceRouter, /path: "workspaces\/:workspaceId"/);
  assert.match(workspaceSystemRouter, /path: "flow\/new"/);
  assert.doesNotMatch(router, /path: "flows\/new/);
  assert.match(
    navbarControls,
    /APP_PATHS\.newWorkspaceFlow\([\s\S]*workspaceUrlSegment\(selectedWorkspace\?\.name \?\? ""\),[\s\S]*activeSystemId/,
    "the global create menu should keep the selected Workspace in the Flow creation URL",
  );
  assert.match(
    flowNavigation,
    /workspaceName[\s\S]*APP_PATHS\.newWorkspaceFlow\(workspaceName, systemId\)/,
    "named workspace routes should remain named when entering Flow creation",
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
  assert.match(scopedPage, /useWorkspaceContext/);
  assert.match(scopedPage, /flowCreationReturnPath\(/);
  assert.match(flowCreationNavigation, /APP_PATHS\.workspaceSystemFlows/);
  assert.match(flowCreationNavigation, /APP_PATHS\.systemFlows/);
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
    clientProviders,
    /<Notifications\s*\/>/,
    "the notification library host should render at the app root",
  );
});
