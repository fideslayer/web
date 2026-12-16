import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;
const assertTopFile = (path) =>
  assert.doesNotThrow(() => statSync(join(root, path)), `${path} should exist`);

const locations = [
  {
    name: "system",
    topPaths: [
      "app/systems/[systemId]/page.next.tsx",
      "app/systems/[systemId]/flows/page.next.tsx",
      "app/systems/[systemId]/runs/page.next.tsx",
      "app/systems/[systemId]/runs/[runId]/page.next.tsx",
      "app/systems/[systemId]/environments/page.next.tsx",
    ],
  },
  {
    name: "run",
    topPaths: ["app/runs/[runId]/page.next.tsx"],
  },
  {
    name: "report",
    topPaths: ["app/reports/[reportId]/page.next.tsx"],
  },
  {
    name: "workspace-name",
    topPaths: [
      "app/[workspaceName]/page.next.tsx",
      "app/[workspaceName]/workspace/new/page.next.tsx",
    ],
  },
];

test("location-owned routes are each reachable as their own Next App Router page", () => {
  for (const location of locations) {
    for (const topPath of location.topPaths) {
      assertTopFile(topPath);
    }
  }
});
