import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;
function read(path) {
  // Paths are fixed repository-local fixtures.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  return readFileSync(join(root, "src", path), "utf8");
}
const assertTopFile = (path) =>
  assert.doesNotThrow(() => statSync(join(root, path)), `${path} should exist`);

test("System Flow library is available from the Workspace and System scoped route", () => {
  const systemFlowRoute = read("next/flow-routes/SystemFlowRoute.tsx");
  const flowPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/page.tsx",
  );

  assertTopFile(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/page.next.tsx",
  );
  assert.match(
    systemFlowRoute,
    /<SystemFlowPage\s*\/>/,
    "the System Flow library route should resolve the supplied workspace-scoped URL",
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
  const layout = [
    read("app/authenticated-shell/AuthenticatedLayout.tsx"),
    read("app/AppShell.tsx"),
  ].join("\n");
  const navbarControls = read("app/navbar-controls/NavbarControls.tsx");
  const flowNavigation = read("app/navigation-paths/flow-navigation.ts");
  const createMenu = read("components/CreateMenu/CreateMenu.tsx");
  const scopedPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page.tsx",
  );
  const flowForm = read("components/FlowForm/FlowForm.tsx");
  const flowCreationNavigation = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/flowCreationNavigation.ts",
  );
  // The root Next entrypoint is a fixed repository-local fixture.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const rootLayout = readFileSync(join(root, "app", "layout.next.tsx"), "utf8");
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
  assertTopFile(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page.next.tsx",
  );
  assert.throws(
    () => statSync(join(root, "app/flows/new/page.next.tsx")),
    "Flow creation should not be globally available outside a Workspace/System scope",
  );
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
  assert.match(layout, /params\.systemId/);
  assert.match(createMenu, /disabled=\{!newFlowPath\}/);
  assert.match(createMenu, /href=\{newFlowPath \?\? "#"\}/);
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
    rootLayout,
    /@mantine\/notifications\/styles\.css/,
    "the notification library styles should load once at the app root",
  );
  assert.match(
    clientProviders,
    /<Notifications\s*\/>/,
    "the notification library host should render at the app root",
  );
});
