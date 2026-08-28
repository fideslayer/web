import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;

function read(path) {
  return readFileSync(`${root}src/${path}`, "utf8");
}

test("System Configuration navigation wraps before desktop controls overlap", () => {
  const responsiveHeader = read("app-shell-responsive-header.css");

  assert.match(
    responsiveHeader,
    /@media \(max-width: 95rem\) \{[\s\S]*\.primary-nav \{[\s\S]*flex-wrap: wrap;/,
    "the System navigation should wrap before the desktop toolbar can clip links",
  );
});

test("active System navigation includes scoped Configuration", () => {
  const paths = read("app/system-navigation-paths.ts");
  const layout = read("app/layout.tsx");

  assert.match(
    paths,
    /settingsPath: APP_PATHS\.workspaceSystemSettings\([\s\S]*settingsPath: APP_PATHS\.systemSettings\(/,
    "workspace and direct System navigation should both keep Configuration scoped",
  );
  assert.match(
    layout,
    /settingsLabel=\{t\("ui\.system\.configuration"\)\}/,
    "Configuration navigation should use the existing localized System label",
  );
});

test("System navigation exposes exactly one current page for the active route", () => {
  const navigation = read("app/SystemNavigation.tsx");

  assert.match(
    navigation,
    /import \{ NavLink \} from "react-router-dom"/,
    "System navigation should use route-aware links that announce the current page",
  );
  assert.doesNotMatch(
    navigation,
    /import \{ Link \} from "react-router-dom"/,
    "System navigation should not use plain links that cannot expose current location",
  );
  assert.equal(
    (navigation.match(/<NavLink\b/g) ?? []).length,
    7,
    "each System destination should be a route-aware navigation link",
  );
  assert.equal(
    (navigation.match(/\bend\b/g) ?? []).length,
    7,
    "every System destination should match exactly so nested routes do not announce multiple current pages",
  );
});
