import assert from "node:assert/strict";
import test from "node:test";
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
    /schedules:\s*\["schedules"\]/,
    "schedules need a stable query key",
  );
  assert.match(
    workspaceData,
    /validations:\s*\["validations"\]/,
    "validations need a stable query key",
  );
  assert.match(
    workspaceData,
    /api\.listSchedules/,
    "schedule query should use the API client",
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

test("legacy app state reads schedules and validations from the query cache", () => {
  const state = source("app/state.tsx");

  assert.match(
    state,
    /useSchedulesQuery\(\)/,
    "app state should consume schedules query",
  );
  assert.match(
    state,
    /useValidationsQuery\(\)/,
    "app state should consume validations query",
  );
  assert.doesNotMatch(
    state,
    /useState<Validation\[\]>/,
    "app state should not own validation server state",
  );
  assert.doesNotMatch(
    state,
    /useState<Schedule\[\]>/,
    "app state should not own schedule server state",
  );
});
