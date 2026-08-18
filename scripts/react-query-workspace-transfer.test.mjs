import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const root = resolve(import.meta.dirname, "..");
const source = (path) => readFileSync(resolve(root, "src", path), "utf8");

test("workspace transfer delegates export and import to the Registry API", () => {
  const transfer = source("app/workspaceTransfer.ts");
  const api = source("apiWorkspace.ts");

  assert.match(
    api,
    /\/workspaces\/\$\{encodeURIComponent\(workspaceId\)\}\/export/,
  );
  assert.match(
    api,
    /\/workspaces\/\$\{encodeURIComponent\(workspaceId\)\}\/import/,
  );
  assert.match(transfer, /workspaceApi\.exportWorkspace/);
  assert.match(transfer, /workspaceApi\.importWorkspace/);
  assert.doesNotMatch(transfer, /createSystem|createFlow|writeEnvironment/);
});

test("the web does not serialize or resolve the Registry transfer schema", () => {
  const transfer = source("workspaceTransfer.ts");

  assert.match(transfer, /JSON\.stringify\(snapshot/);
  assert.match(
    transfer,
    /parseWorkspaceTransferFile\(value: unknown\): unknown/,
  );
  assert.doesNotMatch(
    transfer,
    /WorkspaceSystemTransfer|resolveWorkspaceSystemTransfer/,
  );
});
