import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;

function read(path) {
  return readFileSync(`${root}src/${path}`, "utf8");
}

test("System navigation renders as a tab bar below the top navbar", () => {
  const tabStyles = read("app-chrome/app-shell-navigation-tabs.css");
  const layout = [
    read("app/authenticated-shell/AuthenticatedLayout.tsx"),
    read("app/AppShell.tsx"),
  ].join("\n");
  const navigation = read("app/system-navigation/SystemNavigation.tsx");

  assert.match(
    tabStyles,
    /"navbar navbar"\s+"tabs tabs"\s+"aside main"/,
    "the layout should reserve a row for System navigation below the navbar",
  );
  assert.ok(
    layout.indexOf("</nav>") < layout.indexOf("<SystemNavigation"),
    "System navigation should render after the top navbar rather than inside it",
  );
  assert.match(
    tabStyles,
    /\.top-navbar > \.navbar-breadcrumbs \{[\s\S]*margin-inline-end: auto;/,
    "the top navbar should retain a flexible split before its utility controls",
  );
  assert.match(
    navigation,
    /<nav aria-label=\{navigationLabel\} className="primary-nav">/,
    "System navigation should be landmarked as a tab bar",
  );
  assert.match(
    tabStyles,
    /\.primary-nav-tab\[aria-current="page"\] \{[\s\S]*border-bottom-color: var\(--fl-color-action-primary-default\);/,
    "the current System destination should be visually selected as a tab",
  );
  assert.match(
    layout,
    /hasPrimaryNavigation=\{systemNavigation !== null\}/,
    "the app shell should reserve the content grid row when System tabs are present",
  );
});

test("active System navigation includes scoped Configuration", () => {
  const paths = read("app/system-navigation/system-navigation-paths.ts");
  const layout = [
    read("app/authenticated-shell/AuthenticatedLayout.tsx"),
    read("app/AppShell.tsx"),
  ].join("\n");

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
  const navigation = read("app/system-navigation/SystemNavigation.tsx");

  assert.match(
    navigation,
    /import Link from "next\/link"/,
    "System navigation should use route-aware links that announce the current page",
  );
  assert.doesNotMatch(
    navigation,
    /react-router-dom/,
    "System navigation should not use plain links that cannot expose current location",
  );
  assert.equal(
    (navigation.match(/<Link\b/g) ?? []).length,
    7,
    "each System destination should be a route-aware navigation link",
  );
  assert.equal(
    (navigation.match(/aria-current=/g) ?? []).length,
    7,
    "every System destination should match exactly so nested routes do not announce multiple current pages",
  );
});
