import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const source = (path) => readFileSync(join(root, "src", path), "utf8");

test("System Flows has recoverable loading, failure, and empty feedback", () => {
  const page = source("app/systems/[systemId]/flows/page.tsx");
  const translations = source("i18n/additional/system.translation.ts");

  assert.match(
    page,
    /flowsQuery\.isPending[\s\S]*?<Group aria-live="polite" gap="xs">/,
    "loading should be announced with a visible progress indicator",
  );
  assert.match(
    page,
    /flowsQuery\.isError[\s\S]*?role="alert"/,
    "a failed Flow request should be announced as an alert",
  );
  assert.match(
    page,
    /onClick=\{\(\) => void flowsQuery\.refetch\(\)\}/,
    "a failed Flow request should offer a retry action",
  );
  assert.match(
    page,
    /flows\.length === 0[\s\S]*?ui\.system\.flowsEmpty/,
    "an empty System should explain that it has no Flows",
  );
  for (const key of [
    "ui.system.flowsLoading",
    "ui.system.flowsLoadFailed",
    "ui.system.flowsLoadFailedDescription",
    "ui.system.flowsRetry",
    "ui.system.flowsEmpty",
  ]) {
    assert.match(
      translations,
      new RegExp(`"${key}"`, "g"),
      `${key} should remain translated`,
    );
  }
});
