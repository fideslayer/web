import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");

test("new flow navigation trusts the create-flow query mutation cache update", () => {
  const page = source("app/flows/new/page.tsx");

  assert.doesNotMatch(
    page,
    /\brefresh\b/,
    "new Flow should not trigger legacy broad refresh",
  );
  assert.match(page, /APP_PATHS\.systemFlows\(flow\.system_id\)/);
});
