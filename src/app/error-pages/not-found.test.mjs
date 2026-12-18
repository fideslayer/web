import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";

const sourceRoot = new URL("../../../", import.meta.url);

async function readSource(path) {
  // Paths are fixed repository-local fixtures.
  return readFile(new URL(path, sourceRoot), "utf8");
}

test("the App Router serves a recoverable not-found page under the .next.tsx convention", async () => {
  const notFoundPage = await readSource("app/not-found.next.tsx");
  const notFoundClient = await readSource("app/NotFoundClient.tsx");
  const notFoundRoute = await readSource(
    "src/next/entry-routes/NotFoundRoute.tsx",
  );
  const notFoundScreen = await readSource(
    "src/app/error-pages/not-found-screen.tsx",
  );
  const layout = await readSource("app/layout.next.tsx");

  assert.match(
    notFoundPage,
    /NotFoundClient/,
    "the special not-found file should delegate to the client boundary",
  );
  assert.match(
    notFoundClient,
    /"use client"/,
    "the client boundary must opt into client rendering",
  );
  assert.match(
    notFoundClient,
    /dynamic/,
    "the client boundary should lazily load the route",
  );
  assert.match(
    notFoundClient,
    /ssr:\s*false/,
    "the route must not attempt server rendering",
  );
  assert.match(
    notFoundClient,
    /NotFoundRoute/,
    "the client boundary should mount the not-found route",
  );
  assert.match(
    notFoundRoute,
    /<ClientProviders>/,
    "the route should share the app-wide providers (theme, i18n)",
  );
  assert.match(
    notFoundRoute,
    /<NotFoundScreen\s*\/>/,
    "the route should render the not-found screen",
  );
  assert.match(
    notFoundScreen,
    /app\.notFound\.title/,
    "the screen should use the typed i18n system for its title",
  );
  assert.match(
    notFoundScreen,
    /app\.notFound\.systems/,
    "the screen should link to the systems list",
  );
  assert.match(
    notFoundScreen,
    /app\.notFound\.runs/,
    "the screen should link to runs",
  );
  assert.match(
    layout,
    /app-not-found\.css/,
    "the root layout should load the not-found screen styles",
  );
  const pagesApp = await readSource("pages/_app.next.tsx");
  assert.match(
    pagesApp,
    /app-not-found\.css/,
    "the pages router app should load the not-found screen styles",
  );
});
