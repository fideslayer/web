import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const source = (path) => readFileSync(join(root, "src", path), "utf8");

test("a System page links to its scoped Reports page", () => {
  const paths = source("app/paths.ts");
  const systemPage = source("app/systems/[systemId]/page.tsx");
  const router = source("app/systems/[systemId]/router.tsx");
  const reportsPagePath = "app/systems/[systemId]/reports/page.tsx";

  assert.match(
    paths,
    /systemReports: \(systemId: string\) =>\s*`\/systems\/\$\{encodeURIComponent\(systemId\)\}\/reports`/,
    "paths should expose System-owned Reports",
  );
  assert.match(
    paths,
    /workspaceSystemReports: \(workspaceName: string, systemId: string\)/,
    "paths should expose workspace-scoped System Reports",
  );
  assert.match(
    systemPage,
    /APP_PATHS\.systemReports\(decodedSystemId\)/,
    "the System page should provide a Reports link for itself",
  );
  assert.match(
    router,
    /path: "reports"[\s\S]*element: <SystemReportsPage \/>/,
    "the System router should resolve the dedicated Reports page",
  );
  assert.equal(
    existsSync(join(root, "src", reportsPagePath)),
    true,
    "the dedicated System Reports page should exist",
  );

  const reportsPage = source(reportsPagePath);
  assert.match(
    reportsPage,
    /report\.system_id === decodedSystemId/,
    "the System Reports page should render only Reports owned by the current System",
  );
  assert.match(
    reportsPage,
    /useReportsQuery\(\)/,
    "the System Reports page should load persisted Reports",
  );
});
