import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("Next.js compatibility entry preserves the legacy client router", () => {
  assert.equal(
    existsSync(new URL("../next.config.mjs", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(new URL("../pages/[[...path]].next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(new URL("../pages/_app.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../pages/oauth/mcp/authorize.next.tsx", import.meta.url),
    ),
    true,
  );

  const packageJson = JSON.parse(read("package.json"));
  assert.equal(packageJson.scripts["dev:next"], "next dev");
  assert.equal(packageJson.scripts["build:next"], "next build");
  assert.equal(packageJson.scripts["start:next"], "next start");

  const config = read("next.config.mjs");
  assert.match(config, /pageExtensions/);
  assert.match(config, /VITE_AUTH0_DOMAIN/);
  assert.match(config, /async rewrites/);
  assert.match(config, /api\/copilotkit/);

  const environmentModule = read("src/env.ts");
  assert.match(environmentModule, /process\.env\.VITE_DEV_AUTH_BYPASS/);

  const errorBoundary = read("src/app/error-boundary.tsx");
  assert.doesNotMatch(errorBoundary, /import\.meta\.env/);

  const fallbackPage = read("pages/[[...path]].next.tsx");
  assert.match(fallbackPage, /ssr:\s*false/);
  assert.match(fallbackPage, /LegacyApp/);

  const mcpAuthorizationPage = read("pages/oauth/mcp/authorize.next.tsx");
  assert.match(mcpAuthorizationPage, /ssr:\s*false/);
  assert.match(mcpAuthorizationPage, /McpAuthorizationRoute/);

  const mcpAuthorizationRoute = read("src/next/McpAuthorizationRoute.tsx");
  assert.match(mcpAuthorizationRoute, /<I18nProvider>/);
  assert.match(mcpAuthorizationRoute, /<McpAuthorizationPage\s*\/>/);

  const legacyApp = read("src/next/LegacyApp.tsx");
  assert.match(legacyApp, /<App\s*\/>/);
  assert.match(legacyApp, /initializeBrowserTelemetry/);
  assert.match(legacyApp, /initializeThemeMode/);
});
