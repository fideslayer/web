import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "..", "src", path), "utf8");

test("System creation uses a TanStack mutation and refreshes the systems cache", () => {
  const queries = source("app/queries/workspaceData.ts");
  const state = source("app/state.tsx");
  const createSystemQueries = queries.slice(
    queries.indexOf("export function useCreateSystemMutation"),
  );

  assert.match(
    queries,
    /export function useCreateSystemMutation\(/,
    "System creation should be exposed by the query boundary",
  );
  assert.match(
    queries,
    /useMutation\(/,
    "System creation should use a TanStack mutation",
  );
  assert.match(
    createSystemQueries,
    /workspaceApi\.listSystems\(workspaceId\)/,
    "System creation should check the authorized persisted collection before creating",
  );
  assert.match(
    createSystemQueries,
    /const canonicalDisplayName = name\.trim\(\)\.toLowerCase\(\);[\s\S]*?system\.name\.trim\(\)\.toLowerCase\(\) === canonicalDisplayName/,
    "System creation should reuse a System when its canonical display name already exists in the selected workspace",
  );
  assert.doesNotMatch(
    createSystemQueries,
    /system\.id === name\.trim\(\)\.toLowerCase\(\)/,
    "System creation must not derive or compare an identifier from the display name",
  );
  assert.match(
    createSystemQueries,
    /existingSystem\?\.id[\s\S]*?systemId: existingSystem\.id/,
    "an idempotent result should preserve the existing System's stable returned identifier",
  );
  assert.match(
    createSystemQueries,
    /const \{ data, response \} = await registryClient\.POST\("\/api\/v1\/systems"/,
    "System creation should use the OpenAPI client's parsed response data when no System exists",
  );
  assert.match(
    createSystemQueries,
    /alreadyExisted: false/,
    "a newly persisted System should be distinguished from an existing result",
  );
  assert.match(
    createSystemQueries,
    /!isRecord\(responseData\)[\s\S]*?typeof responseData\.id !== "string"[\s\S]*?typeof responseData\.name !== "string"/,
    "System creation should validate the parsed persisted System with a runtime record guard",
  );
  assert.doesNotMatch(
    createSystemQueries,
    /response\.json\(\)/,
    "openapi-fetch already consumes the response body before returning it",
  );
  assert.match(
    queries,
    /invalidateQueries\(\{ queryKey: \["systems"\] \}\)/,
    "a created System must invalidate the persisted systems collection",
  );
  assert.match(
    state,
    /useCreateSystemMutation\(/,
    "AppState should delegate System creation to the query mutation",
  );
  assert.doesNotMatch(
    state,
    /registryClient\.POST/,
    "AppState must not bypass the query mutation boundary",
  );
});
