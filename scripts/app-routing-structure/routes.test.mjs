import { test } from "vitest";
import {
  assertDirectory,
  assertFile,
  assertTopFile,
  read,
  root,
  sourceDirectory,
} from "./helpers.mjs";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

test("Next App Router owns route modules under the selected System scope", () => {
  assertFile("app/page.tsx");
  assertFile(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page.tsx",
  );
  assertFile("app/runs/[runId]/page.tsx");
  assertFile("app/settings/page.tsx");
  assertFile("app/environments/page.tsx");
  assertTopFile(
    "app/workspace/[workspaceName]/systems/[systemId]/environments/page.next.tsx",
  );
  assertTopFile(
    "app/workspace/[workspaceName]/systems/[systemId]/settings/page.next.tsx",
  );
  assert.throws(
    () => statSync(join(root, "app/environments/page.next.tsx")),
    "Next should not expose a global environments route outside a System scope",
  );
});
test("legacy route pages retain mock directories", () => {
  const routeDirectories = [
    "app",
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new",
    "app/[workspaceName]/systems/new",
    "app/systems/[systemId]",
    "app/systems/[systemId]/flows",
    "app/runs/[runId]",
    "app/settings",
    "app/user-settings",
    "app/user-settings/token-access",
    "app/environments",
    "app/release-review",
  ];
  for (const routeDirectory of routeDirectories) {
    assertDirectory(`${routeDirectory}/mocks`);
  }
});
test("product runtime surfaces avoid mock and dogfood framing", () => {
  const roots = [
    join(sourceDirectory, "components"),
    join(sourceDirectory, "stories"),
  ];
  const checkedFiles = roots.flatMap((directory) =>
    readdirSync(directory, { recursive: true })
      .map((entry) => join(directory, String(entry)))
      .filter((entry) => statSync(entry).isFile())
      .filter((entry) => /\.(ts|tsx|css)$/.test(entry)),
  );
  const offenders = checkedFiles.flatMap((file) => {
    const text = readFileSync(file, "utf8");
    const banned = new RegExp("Dog" + "food|dog" + "food|mock|Mock");
    return banned.test(text) ? [file.replace(`${sourceDirectory}/`, "")] : [];
  });
  assert.deepEqual(
    offenders,
    [],
    `rename product surfaces away from mock/dogfood framing: ${offenders.join(", ")}`,
  );
}, 30_000); // The 502-file scan takes 30 ms alone; 5 s is too short when load starves the worker.
test("mobile app layout stacks sidebar above route content", () => {
  const styles = [
    "app-shell-styles/app-shell.css",
    "app-shell/app-shell.part-1.css",
    "app-shell/app-shell.part-2.css",
    "app-shell/app-shell.part-3.css",
    "app-shell/app-shell.part-4.css",
    "app-shell/app-shell.part-5.css",
  ]
    .map(read)
    .join("\n");
  assert.match(
    styles,
    /@media \(max-width: 47\.5rem\)/,
    "styles should define a phone layout breakpoint",
  );
  assert.match(
    styles,
    /grid-template-columns: 1fr;/,
    "phone layout should not keep a fixed sidebar column",
  );
  assert.match(
    styles,
    /border-inline-end: 0;/,
    "phone sidebar should stop dividing content horizontally",
  );
});
test("Next application layout delegates routing instead of branching on product routes", () => {
  const applicationLayout = read("next/ApplicationLayout.tsx");
  assert.doesNotMatch(
    applicationLayout,
    /globalThis\.location|pushState|popstate/,
    "the Next application layout should not own manual browser history logic",
  );
  assert.doesNotMatch(
    applicationLayout,
    /isSettingsPage|isNewFlowPage/,
    "the Next application layout should not branch on product page routes",
  );
});
