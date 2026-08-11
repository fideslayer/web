import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");

for (const path of [
  "app/systems/[systemId]/page.tsx",
  "app/systems/[systemId]/schedules/page.tsx",
]) {
  test(`${path} sources its system data from TanStack Query`, () => {
    const page = source(path);

    assert.match(
      page,
      /useFlowsQuery/,
      "system routes should read flows from TanStack Query",
    );
    assert.match(
      page,
      /useSystemSchedulesQuery/,
      "system routes should read scoped schedules from TanStack Query",
    );
    assert.doesNotMatch(
      page,
      /useAppState/,
      "system routes should not depend on legacy app state",
    );
    assert.doesNotMatch(
      page,
      /\brefresh\b/,
      "schedule mutations should refresh their scoped query only",
    );
  });
}
