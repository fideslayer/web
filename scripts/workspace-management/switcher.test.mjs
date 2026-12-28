import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("the app shell exposes a server-backed Workspace switcher", () => {
  const switcherPath = join(
    root,
    "src/components/WorkspaceSwitcher/WorkspaceSwitcher.tsx",
  );
  assert.equal(
    existsSync(switcherPath),
    true,
    "a Workspace switcher should be available in the app shell",
  );

  const shell = read("app/navbar-controls/NavbarControls.tsx");
  const switcher = read("components/WorkspaceSwitcher/WorkspaceSwitcher.tsx");

  assert.match(
    shell,
    /<WorkspaceSwitcher/,
    "the authenticated shell should render the switcher",
  );
  assert.match(
    switcher,
    /workspaces\.map\(\(\{ id, name \}\)/,
    "the switcher should display server Workspace names",
  );
  assert.match(
    switcher,
    /disabled=\{isLoading \|\| workspaces\.length === 0\}/,
    "the switcher should not accept a selection before server Workspaces load",
  );
  assert.match(
    shell,
    /setSelectedSystemId\(null\)/,
    "switching Workspaces should clear the active System context",
  );
});
