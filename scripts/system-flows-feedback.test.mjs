import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";
import { readLocaleText } from "./locale-source.mjs";

const root = new URL("..", import.meta.url).pathname;
const source = (path) => readFileSync(join(root, "src", path), "utf8");

test("System Flows has recoverable loading, failure, and empty feedback", () => {
  const page = source("app/systems/[systemId]/flows/page.tsx");
  const translations = readLocaleText(join(root, "src"), "en");
  const controls = source(
    "app/systems/[systemId]/flows/FlowCatalogSearchControls.tsx",
  );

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
    "ui.system.flowsSearch",
    "ui.system.flowsSearchPlaceholder",
    "ui.system.flowsSearchEmpty",
    "ui.system.flowsClearSearch",
  ]) {
    assert.match(
      translations,
      new RegExp(`"${key}"`, "g"),
      `${key} should remain translated`,
    );
  }
  assert.match(
    page,
    /replaceSearchParameters\(serializeFlowCatalogSearch\(nextQuery\)\)/,
    "Flow search should keep shareable URL state without adding history entries",
  );
  assert.match(
    controls,
    /<TextInput[\s\S]*?maxLength=\{200\}/,
    "Flow search should be bounded",
  );
  assert.match(
    controls,
    /!hasMatches[\s\S]*?role="status"[\s\S]*?flowsClearSearch/,
    "an empty search should explain the result and provide recovery",
  );
});
