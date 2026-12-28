import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const root = resolve(import.meta.dirname, "../..");
const source = (path) => readFileSync(resolve(root, "src", path), "utf8");

test("workspace transfer delegates export, planning, and decisions to the Registry API", () => {
  const transfer = source("app/workspace-transfer/workspaceTransfer.ts");
  const api = source("api-modules/apiWorkspace.ts");

  assert.match(
    api,
    /\/workspaces\/\$\{encodeURIComponent\(workspaceId\)\}\/export/,
  );
  assert.match(
    api,
    /\/workspaces\/\$\{encodeURIComponent\(workspaceId\)\}\/import\/plan/,
  );
  assert.match(
    api,
    /\/import\/plans\/\$\{encodeURIComponent\(planId\)\}\/decision/,
  );
  assert.match(transfer, /workspaceApi\.exportWorkspace/);
  assert.match(transfer, /workspaceApi\.planWorkspaceImport/);
  assert.match(transfer, /workspaceApi\.decideWorkspaceImport/);
  assert.doesNotMatch(transfer, /createSystem|createFlow|writeEnvironment/);
});

test("workspace settings plans Handbook imports through Registry before explicit resolution", () => {
  const settings = source("components/SettingsPage/SettingsPage.tsx");
  const section = source(
    "components/SettingsPage/workspace-transfer/WorkspaceTransferSection.tsx",
  );
  const modal = source(
    "components/SettingsPage/workspace-transfer/WorkspaceImportModal.tsx",
  );

  assert.match(settings, /<WorkspaceTransferSection/);
  assert.match(
    section,
    /planWorkspaceImportFile\(\{ file, planWorkspaceImport \}\)/,
  );
  assert.match(section, /<WorkspaceImportModal/);
  assert.match(modal, /<PlanImportView/);
  assert.match(modal, /decideWorkspaceImport\(plan\.planId, "approve"\)/);
  assert.match(modal, /decideWorkspaceImport\(plan\.planId, "deny"\)/);
});

test("mobile exports use the native share sheet before falling back to download", () => {
  const transfer = source("workspace-transfer-files/workspaceTransfer.ts");

  assert.match(transfer, /navigator\.canShare\?\.\(shareData\)/);
  assert.match(transfer, /await navigator\.share\(shareData\)/);
  assert.match(transfer, /anchor\.download = filename/);
  assert.match(
    transfer,
    /window\.setTimeout\(\(\) => URL\.revokeObjectURL\(url\), 1_000\)/,
  );
});
test("the web does not serialize or resolve the Registry transfer schema", () => {
  const transfer = source("workspace-transfer-files/workspaceTransfer.ts");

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
