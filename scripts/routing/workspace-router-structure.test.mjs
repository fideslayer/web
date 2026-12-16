import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;
const assertTopFile = (path) =>
  assert.doesNotThrow(() => statSync(join(root, path)), `${path} should exist`);

test("workspace-scoped routes compose System-owned route modules", () => {
  assertTopFile(
    "app/workspaces/[workspaceId]/systems/[systemId]/page.next.tsx",
  );
  assertTopFile(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page.next.tsx",
  );
});
