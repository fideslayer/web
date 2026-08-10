import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const root = resolve(import.meta.dirname, "..");
const source = (path) => readFileSync(resolve(root, path), "utf8");

test("new System creation writes through the Systems Query mutation", () => {
  const systems = source("src/app/queries/systems.ts");
  const page = source("src/app/systems/new/page.tsx");
  const appState = source("src/app/state.tsx");

  assert.match(systems, /useCreateSystemMutation\(/);
  assert.match(systems, /queryClient\.setQueryData\(queryKeys\.environments/);
  assert.match(page, /useCreateSystemMutation\(/);
  assert.doesNotMatch(page, /useAppState\(/);
  assert.doesNotMatch(appState, /createSystem/);
});
