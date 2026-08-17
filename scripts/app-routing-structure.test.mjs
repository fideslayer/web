import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";
const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");

test("environment prompts are a flat key-to-prompt library", () => {
  const types = source("apiTypes.ts");
  const environment = source("components/RunSetupPage/runEnvironment.ts");
  const preferences = source(
    "components/RunSetupPage/environmentPreferences.ts",
  );
  assert.match(types, /interface FlowEnvironment \{\s+prompt: string;/);
  assert.doesNotMatch(
    types.slice(
      types.indexOf("interface FlowEnvironment"),
      types.indexOf("export type ValidationStatus"),
    ),
    /system_id\?:/,
  );
  assert.match(
    environment,
    /selectedEnvironmentKey\(state[\s\S]*return state\.selectedEnvironment/,
  );
  assert.doesNotMatch(
    environment,
    /systemId|systemName|systemNames|environmentsForSystem/,
  );
  assert.doesNotMatch(preferences, /systemId|systemName|system_id/);
});

test("run setup selects and submits exactly the environment key", () => {
  const setup = source(
    "components/RunSetupPage/IntegratedEnvironmentSetup.tsx",
  );
  const page = source("components/RunSetupPage/RunSetupPage.tsx");
  assert.match(setup, /state\.environments\.map/);
  assert.match(setup, /selectedEnvironment: environment\.id/);
  assert.doesNotMatch(setup, /selectedSystemName|chooseSystem|systemNames/);
  assert.match(
    page,
    /runApi\.createRun\(flowId, selectedEnvironmentKey\(state\)\)/,
  );
});

test("prompt library is a global route rather than a System child", () => {
  const paths = source("app/paths.ts");
  const router = source("app/router.tsx");
  const systemRouter = source("app/systems/[systemId]/router.tsx");
  assert.match(paths, /environments: "environments"/);
  assert.match(router, /path: "environments", element: <EnvironmentsPage \/>/);
  assert.doesNotMatch(systemRouter, /path: "environments"/);
});
