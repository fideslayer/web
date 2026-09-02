import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;

function read(path) {
  return readFileSync(`${root}src/${path}`, "utf8");
}

function navigationPaths() {
  return read("app/system-navigation-paths.ts");
}

test("active System navigation includes scoped Reports", () => {
  const paths = navigationPaths();
  const layout = [read("app/layout.tsx"), read("app/AppShell.tsx")].join("\n");

  assert.match(
    paths,
    /APP_PATHS\.workspaceSystemReports\([\s\S]*APP_PATHS\.systemReports\(/,
    "workspace and direct System navigation should both keep Reports scoped",
  );
  assert.match(
    layout,
    /reportsLabel=\{t\("ui\.system\.reportsTitle"\)\}/,
    "Reports navigation should use the existing localized System label",
  );
});

test("active System navigation includes scoped Environments", () => {
  const paths = navigationPaths();
  const layout = [read("app/layout.tsx"), read("app/AppShell.tsx")].join("\n");

  assert.match(
    paths,
    /APP_PATHS\.workspaceSystemEnvironments\([\s\S]*APP_PATHS\.systemEnvironments\(/,
    "workspace and direct System navigation should both keep Environments scoped",
  );
  assert.match(
    layout,
    /environmentsLabel=\{t\("ui\.system\.environments"\)\}/,
    "Environments navigation should use the existing localized System label",
  );
});

test("active System navigation includes scoped Run history", () => {
  const paths = navigationPaths();
  const layout = [read("app/layout.tsx"), read("app/AppShell.tsx")].join("\n");

  assert.match(
    paths,
    /APP_PATHS\.workspaceSystemRunHistory\([\s\S]*APP_PATHS\.systemRunHistory\(/,
    "workspace and direct System navigation should both keep Run history scoped",
  );
  assert.match(
    layout,
    /historyLabel=\{t\("ui\.system\.runHistory"\)\}/,
    "Run history navigation should use the existing localized System label",
  );
});

test("active System navigation returns to the scoped System overview", () => {
  const paths = navigationPaths();
  const layout = [read("app/layout.tsx"), read("app/AppShell.tsx")].join("\n");

  assert.match(
    paths,
    /overviewPath: APP_PATHS\.workspaceSystem\([\s\S]*overviewPath: APP_PATHS\.system\(/,
    "workspace and direct System navigation should both return to the System overview",
  );
  assert.match(
    layout,
    /overviewLabel=\{t\("ui\.system\.view"\)\}/,
    "System overview navigation should use the existing localized label",
  );
});
