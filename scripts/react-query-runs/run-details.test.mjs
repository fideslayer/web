import assert from "node:assert/strict";
import { test } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "..", "src", path), "utf8");

test("run detail reads evidence and invalidates run data through TanStack Query", () => {
  const hooks = source("app/queries/runDetails.ts");

  assert.match(
    hooks,
    /useQuery/,
    "run evidence should be read through TanStack Query",
  );
  assert.match(
    hooks,
    /api\.getEvidence/,
    "evidence query should use the API client",
  );
  assert.match(
    hooks,
    /useReviewRunMutation/,
    "reviews should use a mutation hook",
  );
  assert.match(
    hooks,
    /useArchiveRunMutation/,
    "archiving should use a mutation hook",
  );
  assert.match(
    hooks,
    /useStopRunMutation/,
    "stopping should use a mutation hook",
  );
  assert.match(
    hooks,
    /invalidateQueries/,
    "run mutations should invalidate cached runs",
  );
});

test("run detail surfaces do not call the API client or legacy app state directly", () => {
  for (const path of [
    "components/RunDetail/RunDetail.tsx",
    "components/RunDetail/useRunRetry.ts",
    "components/RunDetailActions/RunDetailActions.tsx",
  ]) {
    assert.doesNotMatch(
      source(path),
      /api\./,
      `${path} should use query hooks`,
    );
  }
  assert.doesNotMatch(
    source("app/runs/[runId]/page.tsx"),
    /useAppState/,
    "run detail route should derive its data from query hooks",
  );
});
