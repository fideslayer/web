import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";

const packageJson = new URL("../../package.json", import.meta.url);
const lockfile = new URL("../../pnpm-lock.yaml", import.meta.url);

// The CopilotKit upgrade resolved @ag-ui/client twice — once against zod@3 and
// once against zod@4 — so the AbstractAgent types from @copilotkit/react-core/v2
// and the HttpAgent from @ag-ui/client were no longer assignable, breaking
// `tsc -b`. The overrides in package.json keep the whole tree on one zod.
test("the dependency tree resolves exactly one @ag-ui/client", async () => {
  const lock = await readFile(lockfile, "utf8");
  const zodPeers = new Set(
    [...lock.matchAll(/@ag-ui\/client@1\.0\.5\(([^)]*)\)/g)].map(
      ([, peers]) => peers,
    ),
  );

  assert.deepEqual(
    [...zodPeers],
    ["zod@4.6.7"],
    "expected exactly one @ag-ui/client resolution, against zod@4.6.7",
  );
});

test("the zod overrides that dedupe @ag-ui/client stay in place", async () => {
  const { pnpm } = JSON.parse(await readFile(packageJson, "utf8"));

  assert.equal(pnpm.overrides["@copilotkit/core>zod"], "^4.6.7");
  assert.equal(pnpm.overrides["@copilotkit/shared>zod"], "^4.6.7");
});

test("the direct @ag-ui dependencies share one version with the transitive one", async () => {
  const { devDependencies } = JSON.parse(await readFile(packageJson, "utf8"));

  assert.equal(devDependencies["@ag-ui/client"], "^1.0.5");
  assert.equal(devDependencies["@ag-ui/core"], "^1.0.5");
});
