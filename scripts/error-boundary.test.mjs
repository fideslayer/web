import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";

const sourceRoot = new URL("../src/", import.meta.url);

async function readSource(path) {
  // Paths are fixed repository-local fixtures.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  return readFile(new URL(path, sourceRoot), "utf8");
}

test("the root app is protected by a recoverable error boundary", async () => {
  const clientProviders = await readSource("next/ClientProviders.tsx");
  const boundary = await readSource("app/error-boundary.tsx");

  assert.match(
    clientProviders,
    /<ErrorBoundary>/,
    "shared client providers should mount the boundary around the app",
  );
  assert.match(
    boundary,
    /react-error-boundary/,
    "the boundary should use the maintained error-boundary library",
  );
  assert.match(
    boundary,
    /fallbackRender=\{ErrorFallback\}/,
    "the library boundary should render the product fallback",
  );
  assert.match(
    boundary,
    /onError=\{/,
    "the boundary should report component errors",
  );
  assert.match(
    boundary,
    /resetErrorBoundary/,
    "the fallback should offer an in-place recovery action",
  );
  assert.match(
    boundary,
    /Reload app/,
    "the fallback should offer a full-page recovery action",
  );
});
