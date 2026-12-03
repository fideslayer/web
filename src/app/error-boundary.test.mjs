import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";

const sourceRoot = new URL("../", import.meta.url);

async function readSource(path) {
  // Paths are fixed repository-local fixtures.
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
    /FallbackComponent=\{ErrorFallback\}/,
    "the library boundary should render the product fallback as a component",
  );
  assert.match(
    boundary,
    /function OfflineFallback\(/,
    "the boundary should offer an offline fallback when no locale loads",
  );
  assert.match(
    boundary,
    /const OFFLINE_FALLBACK = \{[^}]*reload: "Reload app"/,
    "the offline fallback should carry its English reload label",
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
    /ReloadButton/,
    "the fallback should offer a full-page recovery action",
  );
});
