import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;
const source = (path) => {
  // Paths are fixed repository-local fixtures.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  return readFileSync(join(root, "src", path), "utf8");
};

test("Flows persist selected System Report ids and normalize legacy responses", () => {
  const types = source("apiTypes.ts");
  const api = source("api-modules/apiWorkflows.ts");

  assert.match(
    types,
    /type RegistryFlow = registryComponents\["schemas"\]\["Flow"\]/,
  );
  assert.match(types, /export type Flow = Omit<RegistryFlow, "report_ids">/);
  assert.match(api, /report_ids: flow\.report_ids \?\? \[\]/);
  assert.match(api, /registryComponents\["schemas"\]\["CreateFlowRequest"\]/);
  assert.match(api, /registryComponents\["schemas"\]\["UpdateFlowRequest"\]/);
});

test("Flow report selection is scoped to the Flow System in create and edit", () => {
  const queries = source("app/queries/flowsAndRuns.ts");
  const createForm = source("components/FlowForm/FlowForm.tsx");
  const editPage = source("app/flows/[flowId]/page.tsx");
  const selector = source(
    "components/FlowReportSelector/FlowReportSelector.tsx",
  );

  assert.match(
    queries,
    /useSystemReportsQuery\(systemId: string \| null \| undefined\)/,
  );
  assert.match(queries, /report\.system_id === systemId/);
  assert.match(createForm, /useSystemReportsQuery\(systemId\)/);
  assert.match(
    editPage,
    /useSystemReportsQuery\(flowQuery\.data\?\.system_id\)/,
  );
  assert.match(createForm, /report_ids: reportIds/);
  assert.match(editPage, /useFlowEditorActions/);
  assert.match(
    source("app/flows/[flowId]/use-flow-editor-actions.ts"),
    /report_ids: reportIds/,
  );
  assert.match(selector, /MultiSelect/);
  assert.match(
    selector,
    /Reports are reusable checks the agent performs while running a Flow/,
  );
  assert.doesNotMatch(selector, /WorkspaceReport/);
});
