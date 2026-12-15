import assert from "node:assert/strict";
import { test } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "..", "src", path), "utf8");

test("System Reports use a shared TanStack Query cache and owning-System mutation hooks", () => {
  const hooks = source("app/queries/workspaceReports.ts");

  assert.match(
    hooks,
    /useQuery/,
    "reports should be read through TanStack Query",
  );
  assert.match(
    hooks,
    /reports: \["reports"\]/,
    "report query keys should match the canonical Registry report cache key",
  );
  assert.match(
    hooks,
    /api\.getReport/,
    "report detail query should use the canonical API client method",
  );
  assert.match(
    hooks,
    /useCreateWorkspaceReportMutation\(systemId: string\)/,
    "report creation should require an explicit owning systemId",
  );
  assert.match(
    hooks,
    /api\.createReport\(\{ \.\.\.report, system_id: systemId \}\)/,
    "report creation should attach the caller's chosen owning System, not a fabricated one",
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
  assert.doesNotMatch(
    hooks,
    /api\.listWorkspaceReports|api\.createWorkspaceReport|api\.updateWorkspaceReport|api\.deleteWorkspaceReport/,
    "hooks must not call the retired workspace-scoped report endpoints",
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
