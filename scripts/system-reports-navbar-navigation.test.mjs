import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;

function read(path) {
  return readFileSync(`${root}src/${path}`, "utf8");
}

test("active System navigation includes scoped Reports", () => {
  const layout = read("app/layout.tsx");

  assert.match(
    layout,
    /APP_PATHS\.workspaceSystemReports\([\s\S]*APP_PATHS\.systemReports\(/,
    "workspace and direct System navigation should both keep Reports scoped",
  );
  assert.match(
    layout,
    /reportsLabel=\{t\("ui\.system\.reportsTitle"\)\}/,
    "Reports navigation should use the existing localized System label",
  );
});
