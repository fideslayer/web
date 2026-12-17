import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = readFileSync(
  resolve(import.meta.dirname, "..", "..", "src", "api-modules", "apiRuns.ts"),
  "utf8",
);

test("starts a Flow Run through the Product API Flow contract", () => {
  assert.match(
    source,
    /`\/flows\/\$\{flowId\}\/runs`/,
    "run starts must use Product API's flow-scoped runs endpoint",
  );
  assert.match(
    source,
    /environment: environment \?\? null/,
    "run starts must send Registry's System-scoped Environment reference",
  );
  assert.doesNotMatch(
    source,
    /environment_key:/,
    "run starts must not serialize the removed environment-key request field",
  );
  assert.doesNotMatch(
    source,
    /`\/runs\/\$\{flowId\}\/start`/,
    "run starts must not use the removed flow-start endpoint",
  );
});
