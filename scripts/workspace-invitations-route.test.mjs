import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("Workspace settings remains reachable after workspace URL synchronization", () => {
  const router = read("app/router.tsx");
  const synchronizer = read("app/WorkspaceUrlSynchronizer.tsx");

  assert.match(router, /path: "settings", element: <SettingsPageRoute \/>/);
  assert.match(
    router,
    /path: "\/:workspaceName"[\s\S]*path: "settings", element: <SettingsPageRoute \/>/,
  );
  assert.match(
    synchronizer,
    /location\.pathname === "\/settings"\s*\? `\$\{workspacePath\}\/settings`\s*:\s*workspacePath/,
  );
});
