import assert from "node:assert/strict";
import { test } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");

test("schedules and validations use keyed TanStack queries and mutations", () => {
  const hooks = source("app/queries/schedulesAndValidations.ts");
  const workspaceData = source("app/queries/workspaceData.ts");

  assert.match(
    workspaceData,
    /useQuery/,
    "workspace data should read resources through TanStack Query",
  );
  assert.match(
    workspaceData,
    /systemSchedules:\s*\(systemId: string\)/,
    "system schedules need a stable parameterized query key",
  );
  assert.match(
    workspaceData,
    /validations:\s*literal\(\["validations"\]\)/,
    "validations need a stable query key",
  );
  assert.match(
    workspaceData,
    /api\.listSystemSchedules/,
    "system schedule query should use the API client",
  );
  assert.match(
    workspaceData,
    /api\.listValidations/,
    "validation query should use the API client",
  );
  assert.match(
    hooks,
    /useCreateSystemScheduleMutation/,
    "schedule creation should be a mutation hook",
  );
  assert.match(
    hooks,
    /useToggleScheduleMutation/,
    "pause/resume should be a mutation hook",
  );
  assert.match(
    hooks,
    /useStartValidationRunsMutation/,
    "validation starts should be a mutation hook",
  );
  assert.match(
    hooks,
    /invalidateQueries/,
    "successful mutations should invalidate affected data",
  );
});

test("schedules and validations bypass legacy app state", () => {
  const state = source("app/state.tsx");

  assert.doesNotMatch(state, /useSchedulesQuery\(\)/);
  assert.doesNotMatch(state, /useValidationsQuery\(\)/);
  assert.doesNotMatch(state, /useState<Validation\[\]>/);
  assert.doesNotMatch(state, /useState<Schedule\[\]>/);
});
