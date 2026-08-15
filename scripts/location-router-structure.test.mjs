import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

const locations = [
  {
    name: "system",
    routerPath: "app/systems/[systemId]/router.tsx",
    exportName: "systemRoutes",
    rootPath: "systems/:systemId",
    nestedPaths: ["flows", "runs", "runs/:runId", "environments"],
  },
  {
    name: "run",
    routerPath: "app/runs/[runId]/router.tsx",
    exportName: "runRoutes",
    rootPath: "runs/:runId",
    nestedPaths: [],
  },
  {
    name: "report",
    routerPath: "app/reports/[reportId]/router.tsx",
    exportName: "reportRoutes",
    rootPath: "reports/:reportId",
    nestedPaths: [],
  },
  {
    name: "workspace-name",
    routerPath: "app/[workspaceName]/router.tsx",
    exportName: "workspaceNameRoutes",
    rootPath: ":workspaceName",
    nestedPaths: [],
  },
];

test("location-owned route modules keep scoped paths out of the root router", () => {
  const workspaceRouter = read("app/[workspaceName]/router.tsx");
  const rootRouter = read("app/router.tsx");

  for (const location of locations) {
    const locationRouter = read(location.routerPath);

    assert.ok(
      (location.name === "workspace-name"
        ? rootRouter
        : workspaceRouter
      ).includes(
        location.name === "workspace-name"
          ? `import { ${location.exportName} } from "./${location.routerPath.slice(4, -4)}";`
          : `import { ${location.exportName} } from "../${location.routerPath.slice(4, -4)}";`,
      ),
      `the root router should compose the ${location.name} route module`,
    );
    assert.match(
      location.name === "workspace-name" ? rootRouter : workspaceRouter,
      new RegExp(`\\.\\.\\.${location.exportName}`),
      `the root router should register ${location.name}-owned routes`,
    );
    assert.doesNotMatch(
      rootRouter,
      new RegExp(`path: "${location.rootPath.replaceAll("/", "\\/")}`),
      `${location.name}-scoped paths should not be declared in the root router`,
    );
    assert.match(
      locationRouter,
      new RegExp(`path: "\\/?${location.rootPath.replaceAll("/", "\\/")}"`),
      `${location.name} route module should own its URL prefix`,
    );

    for (const nestedPath of location.nestedPaths) {
      assert.match(
        locationRouter,
        new RegExp(`path: "${nestedPath.replaceAll("/", "\\/")}"`),
        `${location.name} route module should retain the ${nestedPath} suffix`,
      );
    }
  }
});
