import assert from "node:assert/strict";
import { test } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");

test("workspace reports use a scoped TanStack Query cache and mutation hooks", () => {
  const hooks = source("app/queries/workspaceReports.ts");

  assert.match(
    hooks,
    /useQuery/,
    "reports should be read through TanStack Query",
  );
  assert.match(
    hooks,
    /workspaceReports:/,
    "report keys should be scoped to the workspace",
  );
  assert.match(
    hooks,
    /api\.listWorkspaceReports/,
    "report query should use the API client",
  );
  assert.match(
    hooks,
    /useCreateWorkspaceReportMutation/,
    "report creation should be a mutation hook",
  );
  assert.match(
    hooks,
    /useUpdateWorkspaceReportMutation/,
    "report updates should be a mutation hook",
  );
  assert.match(
    hooks,
    /useDeleteWorkspaceReportMutation/,
    "report deletion should be a mutation hook",
  );
  assert.match(
    hooks,
    /invalidateQueries/,
    "report mutations should invalidate the report cache",
  );
});

test("report routes do not make direct API calls or use legacy refresh", () => {
  for (const path of [
    "app/reports/page.tsx",
    "app/reports/new/page.tsx",
    "app/reports/[reportId]/page.tsx",
  ]) {
    const route = source(path);
    assert.doesNotMatch(route, /api\./, `${path} should use query mutations`);
    assert.doesNotMatch(
      route,
      /\brefresh\b/,
      `${path} should not reload global state`,
    );
  }
});

test("workspace report routes retain route-aware scope while run setup uses Registry reports", () => {
  for (const path of [
    "app/reports/page.tsx",
    "app/reports/new/page.tsx",
    "app/reports/[reportId]/page.tsx",
  ]) {
    assert.match(
      source(path),
      /useWorkspaceReportScope/,
      `${path} should use the workspace selected by its URL`,
    );
    assert.doesNotMatch(
      source(path),
      /DEFAULT_WORKSPACE_ID|workspace-guidde/,
      `${path} should not use a fixed workspace`,
    );
  }

  const newRun = source("app/runs/new/page.tsx");
  assert.match(
    newRun,
    /useReportsQuery/,
    "run setup should read Registry system reports",
  );
  assert.doesNotMatch(
    newRun,
    /useWorkspaceReportScope/,
    "run setup must not call the retired workspace-report contract",
  );
});
