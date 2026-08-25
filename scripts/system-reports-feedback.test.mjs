import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const source = (path) => readFileSync(join(root, "src", path), "utf8");

test("System Reports has recoverable loading and failure feedback", () => {
  const page = source("app/systems/[systemId]/reports/page.tsx");
  const translations = source("i18n/additional/system-reports.translation.ts");

  assert.match(
    page,
    /<Group aria-live="polite" gap="xs">[\s\S]*?<Loader size="sm" \/>/,
    "loading should be announced with a visible progress indicator",
  );
  assert.match(
    page,
    /reportsQuery\.isError[\s\S]*?role="alert"/,
    "a failed report request should be announced as an alert",
  );
  assert.match(
    page,
    /onClick=\{\(\) => void reportsQuery\.refetch\(\)\}/,
    "a failed report request should offer a retry action",
  );
  for (const key of [
    "ui.system.reportsLoadFailed",
    "ui.system.reportsLoadFailedDescription",
    "ui.system.reportsRetry",
  ]) {
    assert.match(
      translations,
      new RegExp(`"${key}"`, "g"),
      `${key} should remain translated`,
    );
  }
});
