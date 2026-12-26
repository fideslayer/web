import assert from "node:assert/strict";
import { read } from "../read.mjs";

/** Route wiring: release review, layout guards and legacy app. */
export function checkWiringReviewAndLayout() {
  const releaseReviewClient = read(
    "app/release-review/ReleaseReviewClient.tsx",
  );
  assert.match(releaseReviewClient, /ReleaseReviewRoute/);

  const releaseReviewRoute = read(
    "src/next/report-routes/ReleaseReviewRoute.tsx",
  );

  assert.match(releaseReviewRoute, /<ReleaseReviewPage\s*\/>/);

  const confidenceSpeedometerPage = read(
    "app/confidence-speedometer/ConfidenceSpeedometerClient.tsx",
  );
  assert.match(confidenceSpeedometerPage, /"use client"/);
  assert.match(confidenceSpeedometerPage, /ssr:\s*false/);
  assert.match(confidenceSpeedometerPage, /ConfidenceSpeedometerRoute/);

  const confidenceSpeedometerRoute = read(
    "src/next/report-routes/ConfidenceSpeedometerRoute.tsx",
  );

  assert.match(confidenceSpeedometerRoute, /<ConfidenceSpeedometerPage\s*\/>/);

  const authenticatedLayout = read(
    "src/app/authenticated-shell/AuthenticatedLayout.tsx",
  );
  assert.match(authenticatedLayout, /export function AuthenticatedLayout/);
  assert.match(authenticatedLayout, /children: ReactNode/);
  assert.match(authenticatedLayout, /<AppShell>/);

  const authenticatedRoute = read(
    "src/auth/route-guards/AuthenticatedRoute.tsx",
  );
  const developmentAuthBypass = read(
    "src/auth/route-guards/DevelopmentAuthBypass.tsx",
  );
  assert.match(authenticatedRoute, /export function AuthenticatedRoute/);
  assert.match(
    authenticatedRoute,
    /allowDevAuthBypass && devAuthBypassEnabled/,
  );
  assert.match(
    developmentAuthBypass,
    /fallbackWorkspaceIds=\{\["development"\]\}/,
  );
  const applicationLayout = read("src/next/ApplicationLayout.tsx");
  assert.match(applicationLayout, /<AuthenticatedRoute allowDevAuthBypass>/);

  const legacyApp = read("src/next/LegacyApp.tsx");
  assert.match(legacyApp, /<NotFoundScreen\s*\/>/);
  assert.match(legacyApp, /ClientProviders/);
  assert.doesNotMatch(legacyApp, /<QueryClientProvider/);
}

/** The MCP authorization page is lazy-loaded so its copy stays out of the shared bundle. */
export function checkLazyMcpAuthorizationRoute() {
  const mcpAuthorizationRoute = read("src/next/McpAuthorizationRoute.tsx");
  assert.match(mcpAuthorizationRoute, /lazy\(/);
  assert.match(
    mcpAuthorizationRoute,
    /import\("\.\.\/components\/McpAuthorizationPage\/McpAuthorizationPage"\)/,
  );
  assert.match(mcpAuthorizationRoute, /<LazyMcpAuthorizationPage\b/);
}
