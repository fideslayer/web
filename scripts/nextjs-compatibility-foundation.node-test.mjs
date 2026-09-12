import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("Next.js route migration preserves the legacy fallback", () => {
  assert.equal(
    existsSync(new URL("../next.config.mjs", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(new URL("../pages/[...path].next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(new URL("../pages/index.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(new URL("../app/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(new URL("../pages/[userId]/index.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(new URL("../app/[userId]/page.next.tsx", import.meta.url)),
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
    false,
  );
  assert.equal(
    existsSync(
      new URL("../app/oauth/mcp/authorize/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/oauth/mcp/authorize/McpAuthorizationClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../pages/callback.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(new URL("../app/callback/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(new URL("../app/callback/CallbackClient.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(new URL("../pages/auth/callback.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(new URL("../app/auth/callback/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../app/auth/callback/AuthCallbackClient.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../app/onboarding/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(new URL("../app/settings/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(new URL("../app/release-review/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(new URL("../app/layout.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../app/confidence-speedometer/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../app/assistant/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../app/onboarding/OnboardingClient.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../app/user-settings/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/user-settings/token-access/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../app/runs/new/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(new URL("../app/runs/[runId]/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(new URL("../app/reports/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../app/[userId]/reports/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../app/reports/new/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../app/[userId]/reports/new/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspaces/[workspaceId]/reports/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../app/reports/new/NewReportClient.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../app/reports/ReportsClient.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../app/user-settings/UserSettingsClient.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/user-settings/token-access/TokenAccessClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../app/runs/new/NewRunClient.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(new URL("../app/settings/SettingsClient.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../app/release-review/ReleaseReviewClient.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../app/layout.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../app/confidence-speedometer/page.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/confidence-speedometer/ConfidenceSpeedometerClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../pages/confidence-speedometer.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(new URL("../pages/assistant.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(new URL("../pages/onboarding.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(new URL("../pages/user-settings.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(new URL("../pages/settings.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(new URL("../pages/release-review.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(new URL("../pages/reports/index.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../pages/[userId]/reports/index.next.tsx", import.meta.url),
    ),
    false,
  );

  assert.equal(
    existsSync(new URL("../pages/reports/new.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../pages/[userId]/reports/new.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../app/reports/[reportId]/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/[userId]/reports/[reportId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/reports/[reportId]/ReportDetailClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../pages/runs/new.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(new URL("../pages/[userId]/runs/new.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../app/[userId]/runs/new/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/[userId]/runs/new/WorkspaceNewRunClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspace/[workspaceName]/systems/[systemId]/runs/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspaces/[workspaceId]/systems/[systemId]/runs/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../pages/workspaces/[workspaceId]/systems/[systemId]/flow.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspaces/[workspaceId]/systems/[systemId]/flow/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspaces/[workspaceId]/systems/[systemId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspaces/[workspaceId]/systems/[systemId]/flows/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspaces/[workspaceId]/systems/[systemId]/flows/[flowId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspace/[workspaceName]/systems/[systemId]/flows/[flowId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspaces/[workspaceId]/systems/[systemId]/environments/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspaces/[workspaceId]/systems/[systemId]/reports/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspaces/[workspaceId]/systems/[systemId]/flow/WorkspaceSystemFlowClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../pages/workspaces/[workspaceId]/systems/[systemId]/flow/new.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspace/[workspaceName]/systems/[systemId]/flow/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspaces/[workspaceId]/systems/[systemId]/flow/new/WorkspaceNewSystemFlowClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../pages/[userId]/systems/new.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../app/[userId]/systems/new/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/[userId]/systems/new/WorkspaceNewSystemClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../pages/[userId]/systems/new/done.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/[userId]/systems/new/done/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/[userId]/systems/new/done/WorkspaceSystemCreationDoneClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspace/[workspaceName]/systems/new/done/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspace/[workspaceName]/systems/[systemId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../pages/flows/[flowId].next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../pages/[userId]/flows/[flowId].next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(new URL("../app/flows/[flowId]/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../app/[userId]/flows/[flowId]/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../app/systems/[systemId]/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../pages/systems/[systemId]/runs.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../pages/workspace/[workspaceName]/systems/[systemId]/runs.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../app/systems/[systemId]/runs/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspace/[workspaceName]/systems/[systemId]/runs/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../pages/systems/[systemId]/runs/[runId].next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/systems/[systemId]/runs/[runId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../pages/workspace/[workspaceName]/systems/[systemId]/runs/[runId].next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspace/[workspaceName]/systems/[systemId]/runs/[runId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../pages/systems/[systemId]/flows.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../pages/workspace/[workspaceName]/systems/[systemId]/flows.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../app/systems/[systemId]/flows/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspace/[workspaceName]/systems/[systemId]/flows/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../pages/systems/[systemId]/reports.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/systems/[systemId]/reports/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/systems/[systemId]/reports/SystemReportsClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../pages/workspace/[workspaceName]/systems/[systemId]/reports.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspace/[workspaceName]/systems/[systemId]/reports/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../pages/systems/[systemId]/runs/history.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../pages/workspace/[workspaceName]/systems/[systemId]/runs/history.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/systems/[systemId]/runs/history/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/systems/[systemId]/settings/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/systems/[systemId]/settings/SystemSettingsClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../pages/systems/[systemId]/environments.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspace/[workspaceName]/systems/[systemId]/runs/history/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/systems/[systemId]/runs/history/SystemRunHistoryClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/systems/[systemId]/environments/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/systems/[systemId]/environments/SystemEnvironmentsClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../pages/workspace/[workspaceName]/systems/[systemId]/settings.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspace/[workspaceName]/systems/[systemId]/settings/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../pages/workspace/[workspaceName]/systems/[systemId]/environments.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/workspace/[workspaceName]/systems/[systemId]/environments/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../pages/[userId]/workspace/new.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../app/[userId]/workspace/new/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../app/[userId]/workspace/new/NewWorkspaceClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../pages/user-settings/token-access.next.tsx", import.meta.url),
    ),
    false,
  );

  const packageJson = JSON.parse(read("package.json"));
  assert.equal(packageJson.scripts["dev:next"], "next dev");
  assert.equal(packageJson.scripts["build:next"], "next build");
  assert.equal(packageJson.scripts["start:next"], "next start");

  const config = read("next.config.mjs");
  assert.match(config, /pageExtensions/);
  assert.match(config, /NEXT_PUBLIC_\$\{name\}/);
  assert.match(config, /VITE_AUTH0_DOMAIN/);
  assert.match(config, /async rewrites/);
  assert.match(config, /api\/copilotkit/);
  assert.match(config, /output:\s*"standalone"/);
  assert.match(config, /auth\/v1\/workspaces/);
  assert.match(config, /oauth-authorization-server/);
  assert.equal(
    existsSync(new URL("../pages/api/healthz.next.ts", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../pages/api/internal/auth/workspaces/[[...path]].next.ts",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../pages/api/oauth-authorization-server.next.ts",
        import.meta.url,
      ),
    ),
    true,
  );

  const environmentModule = read("src/env.ts");
  assert.match(
    environmentModule,
    /process\.env\.NEXT_PUBLIC_VITE_DEV_AUTH_BYPASS/,
  );
  assert.match(environmentModule, /typeof process === "undefined"/);

  const errorBoundary = read("src/app/error-boundary.tsx");
  assert.doesNotMatch(errorBoundary, /import\.meta\.env/);

  const fallbackPage = read("pages/[...path].next.tsx");
  assert.match(fallbackPage, /ssr:\s*false/);
  assert.match(fallbackPage, /LegacyApp/);

  const homePage = read("app/page.next.tsx");
  assert.match(homePage, /HomeClient/);

  const homeClient = read("app/HomeClient.tsx");
  assert.match(homeClient, /"use client"/);
  assert.match(homeClient, /dynamic/);
  assert.match(homeClient, /ssr:\s*false/);
  assert.match(homeClient, /HomeRoute/);

  const workspaceHomePage = read("app/[userId]/page.next.tsx");
  assert.match(workspaceHomePage, /HomeClient/);

  const homeRoute = read("src/next/HomeRoute.tsx");
  assert.match(homeRoute, /<ClientProviders>/);
  assert.match(homeRoute, /<AuthenticatedRoot>/);
  assert.match(homeRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(homeRoute, /BrowserRouter/);
  assert.match(homeRoute, /<AuthenticatedLayout>/);
  assert.match(homeRoute, /<Routes>/);
  assert.match(homeRoute, /path="\/"/);
  assert.match(homeRoute, /\/:workspaceName/);
  assert.match(homeRoute, /<HomePage\s*\/>/);

  const reportsPage = read("app/reports/page.next.tsx");
  assert.match(reportsPage, /ReportsClient/);

  const workspaceReportsPage = read("app/[userId]/reports/page.next.tsx");
  assert.match(workspaceReportsPage, /ReportsClient/);

  const workspaceNameReportsPage = read(
    "app/workspace/[workspaceName]/reports/page.next.tsx",
  );
  assert.match(workspaceNameReportsPage, /ReportsClient/);

  const reportsClient = read("app/reports/ReportsClient.tsx");
  assert.match(reportsClient, /"use client"/);
  assert.match(reportsClient, /dynamic/);
  assert.match(reportsClient, /ssr:\s*false/);
  assert.match(reportsClient, /ReportsRoute/);

  const reportsRoute = read("src/next/ReportsRoute.tsx");
  assert.match(reportsRoute, /<ClientProviders>/);
  assert.match(reportsRoute, /<AuthenticatedRoot>/);
  assert.match(reportsRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(reportsRoute, /BrowserRouter/);
  assert.match(reportsRoute, /<AuthenticatedLayout>/);
  assert.match(reportsRoute, /<Routes>/);
  assert.match(reportsRoute, /\/reports/);
  assert.match(reportsRoute, /\/:workspaceName\/reports/);
  assert.match(reportsRoute, /\/workspace\/:workspaceName\/reports/);
  assert.match(reportsRoute, /<ReportsPage\s*\/>/);

  const newReportPage = read("app/reports/new/page.next.tsx");
  assert.match(newReportPage, /NewReportClient/);

  const workspaceNewReportPage = read("app/[userId]/reports/new/page.next.tsx");
  assert.match(workspaceNewReportPage, /NewReportClient/);
  const workspaceIdNewReportPage = read(
    "app/workspaces/[workspaceId]/reports/new/page.next.tsx",
  );
  assert.match(workspaceIdNewReportPage, /NewReportClient/);

  const workspaceNameNewReportPage = read(
    "app/workspace/[workspaceName]/reports/new/page.next.tsx",
  );
  assert.match(workspaceNameNewReportPage, /NewReportClient/);

  const workspaceNameSystemNewReportPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/reports/new/page.next.tsx",
  );
  assert.match(workspaceNameSystemNewReportPage, /NewReportClient/);
  const workspaceIdSystemNewReportPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/reports/new/page.next.tsx",
  );
  assert.match(workspaceIdSystemNewReportPage, /NewReportClient/);

  const newReportClient = read("app/reports/new/NewReportClient.tsx");
  assert.match(newReportClient, /"use client"/);
  assert.match(newReportClient, /dynamic/);
  assert.match(newReportClient, /ssr:\s*false/);
  assert.match(newReportClient, /NewReportRoute/);

  const newReportRoute = read("src/next/NewReportRoute.tsx");
  assert.match(newReportRoute, /<ClientProviders>/);
  assert.match(newReportRoute, /<AuthenticatedRoot>/);
  assert.match(newReportRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(newReportRoute, /BrowserRouter/);
  assert.match(newReportRoute, /<AuthenticatedLayout>/);
  assert.match(newReportRoute, /<Routes>/);
  assert.match(newReportRoute, /\/reports\/new/);
  assert.match(newReportRoute, /\/:workspaceName\/reports\/new/);
  assert.match(newReportRoute, /\/workspace\/:workspaceName\/reports\/new/);
  assert.match(newReportRoute, /\/workspaces\/:workspaceId\/reports\/new/);
  assert.match(
    newReportRoute,
    /\/workspace\/:workspaceName\/systems\/:systemId\/reports\/new/,
  );
  assert.match(
    newReportRoute,
    /\/workspaces\/:workspaceId\/systems\/:systemId\/reports\/new/,
  );
  assert.match(newReportRoute, /<NewReportPage\s*\/>/);

  const reportDetailPage = read("app/reports/[reportId]/page.next.tsx");
  assert.match(reportDetailPage, /ReportDetailClient/);

  const workspaceReportDetailPage = read(
    "app/[userId]/reports/[reportId]/page.next.tsx",
  );
  assert.match(workspaceReportDetailPage, /ReportDetailClient/);
  const workspaceNameReportDetailPage = read(
    "app/workspace/[workspaceName]/reports/[reportId]/page.next.tsx",
  );
  assert.match(workspaceNameReportDetailPage, /ReportDetailClient/);
  const workspaceIdSystemReportDetailPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/reports/[reportId]/page.next.tsx",
  );
  assert.match(workspaceIdSystemReportDetailPage, /ReportDetailClient/);

  const workspaceNameSystemReportDetailPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/reports/[reportId]/page.next.tsx",
  );
  assert.match(workspaceNameSystemReportDetailPage, /ReportDetailClient/);

  const systemReportDetailPage = read(
    "app/systems/[systemId]/reports/[reportId]/page.next.tsx",
  );
  assert.match(systemReportDetailPage, /ReportDetailClient/);

  const reportDetailClient = read(
    "app/reports/[reportId]/ReportDetailClient.tsx",
  );
  assert.match(reportDetailClient, /"use client"/);
  assert.match(reportDetailClient, /dynamic/);
  assert.match(reportDetailClient, /ssr:\s*false/);
  assert.match(reportDetailClient, /ReportDetailRoute/);

  const reportDetailRoute = read("src/next/ReportDetailRoute.tsx");
  assert.match(reportDetailRoute, /<ClientProviders>/);
  assert.match(reportDetailRoute, /<AuthenticatedRoot>/);
  assert.match(reportDetailRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(reportDetailRoute, /BrowserRouter/);
  assert.match(reportDetailRoute, /<AuthenticatedLayout>/);
  assert.match(reportDetailRoute, /<Routes>/);
  assert.match(reportDetailRoute, /\/reports\/:reportId/);
  assert.match(reportDetailRoute, /\/systems\/:systemId\/reports\/:reportId/);
  assert.match(reportDetailRoute, /\/:workspaceName\/reports\/:reportId/);
  assert.match(
    reportDetailRoute,
    /\/workspace\/:workspaceName\/reports\/:reportId/,
  );
  assert.match(
    reportDetailRoute,
    /\/workspaces\/:workspaceId\/systems\/:systemId\/reports\/:reportId/,
  );
  assert.match(
    reportDetailRoute,
    /\/workspace\/:workspaceName\/systems\/:systemId\/reports\/:reportId/,
  );
  assert.match(reportDetailRoute, /<EditReportPage\s*\/>/);

  const newRunPage = read("app/runs/new/page.next.tsx");
  assert.match(newRunPage, /NewRunClient/);

  const newRunClient = read("app/runs/new/NewRunClient.tsx");
  assert.match(newRunClient, /"use client"/);
  assert.match(newRunClient, /dynamic/);
  assert.match(newRunClient, /ssr:\s*false/);
  assert.match(newRunClient, /NewRunRoute/);

  const workspaceNewRunPage = read("app/[userId]/runs/new/page.next.tsx");
  const workspaceNewRunClient = read(
    "app/[userId]/runs/new/WorkspaceNewRunClient.tsx",
  );
  assert.match(workspaceNewRunPage, /WorkspaceNewRunClient/);
  assert.match(workspaceNewRunClient, /"use client"/);
  assert.match(workspaceNewRunClient, /dynamic/);
  assert.match(workspaceNewRunClient, /ssr:\s*false/);
  assert.match(workspaceNewRunClient, /NewRunRoute/);
  const workspaceIdNewRunPage = read(
    "app/workspaces/[workspaceId]/runs/new/page.next.tsx",
  );
  assert.match(workspaceIdNewRunPage, /NewRunClient/);
  const workspaceNameNewRunPage = read(
    "app/workspace/[workspaceName]/runs/new/page.next.tsx",
  );
  assert.match(workspaceNameNewRunPage, /NewRunClient/);

  const workspaceNameSystemNewRunPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/runs/new/page.next.tsx",
  );
  assert.match(workspaceNameSystemNewRunPage, /NewRunClient/);
  const workspaceIdSystemNewRunPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/runs/new/page.next.tsx",
  );
  assert.match(workspaceIdSystemNewRunPage, /NewRunClient/);

  const systemFlowPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/page.next.tsx",
  );
  const systemFlowClient = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/WorkspaceSystemFlowClient.tsx",
  );
  assert.match(systemFlowPage, /WorkspaceSystemFlowClient/);
  assert.match(systemFlowClient, /"use client"/);
  assert.match(systemFlowClient, /dynamic/);
  assert.match(systemFlowClient, /ssr:\s*false/);
  assert.match(systemFlowClient, /SystemFlowRoute/);

  const systemFlowRoute = read("src/next/SystemFlowRoute.tsx");
  assert.match(systemFlowRoute, /<ClientProviders>/);
  assert.match(systemFlowRoute, /<AuthenticatedRoot>/);
  assert.match(systemFlowRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(systemFlowRoute, /<BrowserRouter>/);
  assert.match(systemFlowRoute, /<AuthenticatedLayout>/);
  assert.match(systemFlowRoute, /<Routes>/);
  assert.match(
    systemFlowRoute,
    /\/workspaces\/:workspaceId\/systems\/:systemId\/flow/,
  );
  assert.match(
    systemFlowRoute,
    /\/workspace\/:workspaceName\/systems\/:systemId\/flow(?!\/)/,
  );
  assert.match(systemFlowRoute, /<SystemFlowPage\s*\/>/);

  const workspaceNameSystemFlowPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/flow/page.next.tsx",
  );
  assert.match(workspaceNameSystemFlowPage, /WorkspaceSystemFlowClient/);

  const workspaceNewSystemFlowPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page.next.tsx",
  );
  const workspaceNewSystemFlowClient = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/WorkspaceNewSystemFlowClient.tsx",
  );
  assert.match(workspaceNewSystemFlowPage, /WorkspaceNewSystemFlowClient/);
  assert.match(workspaceNewSystemFlowClient, /"use client"/);
  assert.match(workspaceNewSystemFlowClient, /dynamic/);
  assert.match(workspaceNewSystemFlowClient, /ssr:\s*false/);
  assert.match(workspaceNewSystemFlowClient, /NewSystemFlowRoute/);

  const workspaceNameNewSystemFlowPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/flow/new/page.next.tsx",
  );
  assert.match(workspaceNameNewSystemFlowPage, /WorkspaceNewSystemFlowClient/);

  const newSystemFlowRoute = read("src/next/NewSystemFlowRoute.tsx");
  assert.match(newSystemFlowRoute, /<ClientProviders>/);
  assert.match(newSystemFlowRoute, /<AuthenticatedRoot>/);
  assert.match(newSystemFlowRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(newSystemFlowRoute, /<BrowserRouter>/);
  assert.match(newSystemFlowRoute, /<AuthenticatedLayout>/);
  assert.match(newSystemFlowRoute, /<Routes>/);
  assert.match(
    newSystemFlowRoute,
    /\/workspaces\/:workspaceId\/systems\/:systemId\/flow\/new/,
  );
  assert.match(
    newSystemFlowRoute,
    /\/workspace\/:workspaceName\/systems\/:systemId\/flow\/new/,
  );
  assert.match(newSystemFlowRoute, /<NewSystemFlowPage\s*\/>/);

  const workspaceNewSystemPage = read("app/[userId]/systems/new/page.next.tsx");
  const workspaceNewSystemClient = read(
    "app/[userId]/systems/new/WorkspaceNewSystemClient.tsx",
  );
  assert.match(workspaceNewSystemPage, /WorkspaceNewSystemClient/);
  assert.match(workspaceNewSystemClient, /"use client"/);
  assert.match(workspaceNewSystemClient, /dynamic/);
  assert.match(workspaceNewSystemClient, /ssr:\s*false/);
  assert.match(workspaceNewSystemClient, /NewSystemRoute/);

  const newSystemRoute = read("src/next/NewSystemRoute.tsx");
  assert.match(newSystemRoute, /<ClientProviders>/);
  assert.match(newSystemRoute, /<AuthenticatedRoot>/);
  assert.match(newSystemRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(newSystemRoute, /<BrowserRouter>/);
  assert.match(newSystemRoute, /<AuthenticatedLayout>/);
  assert.match(newSystemRoute, /<Routes>/);
  assert.match(newSystemRoute, /\/:workspaceName\/systems\/new/);
  assert.match(newSystemRoute, /\/workspaces\/:workspaceId\/systems\/new/);
  assert.match(newSystemRoute, /<NewSystemPage\s*\/>/);

  const workspaceIdNewSystemPage = read(
    "app/workspaces/[workspaceId]/systems/new/page.next.tsx",
  );
  assert.match(workspaceIdNewSystemPage, /WorkspaceNewSystemClient/);

  const workspaceNameNewSystemPage = read(
    "app/workspace/[workspaceName]/systems/new/page.next.tsx",
  );
  assert.match(
    workspaceNameNewSystemPage,
    /import WorkspaceNewSystemClient from "\.\.\/\.\.\/\.\.\/\.\.\/\[userId\]\/systems\/new\/WorkspaceNewSystemClient"/,
  );
  assert.match(workspaceNameNewSystemPage, /<WorkspaceNewSystemClient\s*\/>/);

  const workspaceSystemCreationDonePage = read(
    "app/[userId]/systems/new/done/page.next.tsx",
  );
  const workspaceSystemCreationDoneClient = read(
    "app/[userId]/systems/new/done/WorkspaceSystemCreationDoneClient.tsx",
  );
  assert.match(
    workspaceSystemCreationDonePage,
    /WorkspaceSystemCreationDoneClient/,
  );
  assert.match(workspaceSystemCreationDoneClient, /"use client"/);
  assert.match(workspaceSystemCreationDoneClient, /dynamic/);
  assert.match(workspaceSystemCreationDoneClient, /ssr:\s*false/);
  assert.match(workspaceSystemCreationDoneClient, /SystemCreationDoneRoute/);

  const systemCreationDoneRoute = read("src/next/SystemCreationDoneRoute.tsx");
  assert.match(systemCreationDoneRoute, /<ClientProviders>/);
  assert.match(systemCreationDoneRoute, /<AuthenticatedRoot>/);
  assert.match(
    systemCreationDoneRoute,
    /<AuthenticatedRoute allowDevAuthBypass>/,
  );
  assert.match(systemCreationDoneRoute, /<BrowserRouter>/);
  assert.match(systemCreationDoneRoute, /<AuthenticatedLayout>/);
  assert.match(systemCreationDoneRoute, /<Routes>/);
  assert.match(systemCreationDoneRoute, /\/:workspaceName\/systems\/new\/done/);
  assert.match(
    systemCreationDoneRoute,
    /\/workspaces\/:workspaceId\/systems\/new\/done/,
  );
  assert.match(systemCreationDoneRoute, /<SystemCreationDonePage\s*\/>/);

  const workspaceIdSystemCreationDonePage = read(
    "app/workspaces/[workspaceId]/systems/new/done/page.next.tsx",
  );
  assert.match(
    workspaceIdSystemCreationDonePage,
    /WorkspaceSystemCreationDoneClient/,
  );

  const workspaceNameSystemCreationDonePage = read(
    "app/workspace/[workspaceName]/systems/new/done/page.next.tsx",
  );
  assert.match(
    workspaceNameSystemCreationDonePage,
    /import WorkspaceSystemCreationDoneClient from "\.\.\/\.\.\/\.\.\/\.\.\/\.\.\/\[userId\]\/systems\/new\/done\/WorkspaceSystemCreationDoneClient"/,
  );
  assert.match(
    workspaceNameSystemCreationDonePage,
    /<WorkspaceSystemCreationDoneClient\s*\/>/,
  );

  const newRunRoute = read("src/next/NewRunRoute.tsx");
  assert.match(newRunRoute, /<ClientProviders>/);
  assert.match(newRunRoute, /<AuthenticatedRoot>/);
  assert.match(newRunRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(newRunRoute, /BrowserRouter/);
  assert.match(newRunRoute, /<AuthenticatedLayout>/);
  assert.match(newRunRoute, /<Routes>/);
  assert.match(newRunRoute, /\/runs\/new/);
  assert.match(newRunRoute, /\/:workspaceName\/runs\/new/);
  assert.match(newRunRoute, /\/workspace\/:workspaceName\/runs\/new/);
  assert.match(newRunRoute, /\/workspaces\/:workspaceId\/runs\/new/);
  assert.match(
    newRunRoute,
    /\/workspace\/:workspaceName\/systems\/:systemId\/runs\/new/,
  );
  assert.match(
    newRunRoute,
    /\/workspaces\/:workspaceId\/systems\/:systemId\/runs\/new/,
  );
  assert.match(newRunRoute, /<NewRunPage\s*\/>/);

  const runDetailPage = read("app/runs/[runId]/page.next.tsx");
  assert.match(runDetailPage, /RunDetailClient/);

  const runDetailClient = read("app/runs/[runId]/RunDetailClient.tsx");
  assert.match(runDetailClient, /"use client"/);
  assert.match(runDetailClient, /dynamic/);
  assert.match(runDetailClient, /ssr:\s*false/);
  assert.match(runDetailClient, /RunDetailRoute/);

  const runDetailRoute = read("src/next/RunDetailRoute.tsx");
  assert.match(runDetailRoute, /<ClientProviders>/);
  assert.match(runDetailRoute, /<AuthenticatedRoot>/);
  assert.match(runDetailRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(runDetailRoute, /BrowserRouter/);
  assert.match(runDetailRoute, /<AuthenticatedLayout>/);
  assert.match(runDetailRoute, /<Routes>/);
  assert.match(runDetailRoute, /\/runs\/:runId/);
  assert.match(runDetailRoute, /<RunDetailPage\s*\/>/);

  const flowDetailPage = read("app/flows/[flowId]/page.next.tsx");
  const workspaceFlowDetailPage = read(
    "app/[userId]/flows/[flowId]/page.next.tsx",
  );
  const flowDetailClient = read("app/flows/[flowId]/FlowDetailClient.tsx");
  assert.match(flowDetailPage, /FlowDetailClient/);
  assert.match(workspaceFlowDetailPage, /FlowDetailClient/);
  assert.match(flowDetailClient, /"use client"/);
  assert.match(flowDetailClient, /dynamic/);
  assert.match(flowDetailClient, /ssr:\s*false/);
  assert.match(flowDetailClient, /FlowRoute/);

  const flowRoute = read("src/next/FlowRoute.tsx");
  assert.match(flowRoute, /<ClientProviders>/);
  assert.match(flowRoute, /<AuthenticatedRoot>/);
  assert.match(flowRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(flowRoute, /<BrowserRouter/);
  assert.match(flowRoute, /<AuthenticatedLayout>/);
  assert.match(
    flowRoute,
    /\/workspaces\/:workspaceId\/systems\/:systemId\/flows\/:flowId/,
  );
  assert.match(
    flowRoute,
    /\/workspace\/:workspaceName\/systems\/:systemId\/flows\/:flowId/,
  );
  assert.match(flowRoute, /<FlowPage\s*\/>/);

  const settingsPage = read("app/settings/page.next.tsx");
  assert.match(settingsPage, /SettingsClient/);

  const settingsClient = read("app/settings/SettingsClient.tsx");
  assert.match(settingsClient, /"use client"/);
  assert.match(settingsClient, /dynamic/);
  assert.match(settingsClient, /ssr:\s*false/);
  assert.match(settingsClient, /SettingsRoute/);

  const settingsRoute = read("src/next/SettingsRoute.tsx");
  assert.match(settingsRoute, /<ClientProviders>/);
  assert.match(settingsRoute, /<AuthenticatedRoot>/);
  assert.match(settingsRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(settingsRoute, /<BrowserRouter/);
  assert.match(settingsRoute, /<AuthenticatedLayout>/);
  assert.match(settingsRoute, /<SettingsPageRoute\s*\/>/);

  const systemPage = read("app/systems/[systemId]/page.next.tsx");
  assert.match(systemPage, /SystemClient/);

  const workspaceSystemPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/page.next.tsx",
  );
  assert.match(workspaceSystemPage, /SystemClient/);

  const workspaceIdSystemPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/page.next.tsx",
  );
  assert.match(workspaceIdSystemPage, /SystemClient/);

  const systemClient = read("app/systems/[systemId]/SystemClient.tsx");
  assert.match(systemClient, /"use client"/);
  assert.match(systemClient, /dynamic/);
  assert.match(systemClient, /ssr:\s*false/);
  assert.match(systemClient, /SystemRoute/);

  const systemRoute = read("src/next/SystemRoute.tsx");
  assert.match(systemRoute, /<ClientProviders>/);
  assert.match(systemRoute, /<AuthenticatedRoot>/);
  assert.match(systemRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(systemRoute, /<BrowserRouter/);
  assert.match(systemRoute, /<AuthenticatedLayout>/);
  assert.match(systemRoute, /<Routes>/);
  assert.match(systemRoute, /\/systems\/:systemId/);
  assert.match(systemRoute, /\/workspace\/:workspaceName\/systems\/:systemId/);
  assert.match(systemRoute, /\/workspaces\/:workspaceId\/systems\/:systemId/);
  assert.match(systemRoute, /<SystemPage\s*\/>/);

  const systemRunsPage = read("app/systems/[systemId]/runs/page.next.tsx");
  assert.match(systemRunsPage, /SystemRunsClient/);

  const workspaceSystemRunsPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/runs/page.next.tsx",
  );
  assert.match(workspaceSystemRunsPage, /SystemRunsClient/);

  const workspaceIdSystemRunsPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/runs/page.next.tsx",
  );
  assert.match(workspaceIdSystemRunsPage, /SystemRunsClient/);

  const systemRunsClient = read(
    "app/systems/[systemId]/runs/SystemRunsClient.tsx",
  );
  assert.match(systemRunsClient, /"use client"/);
  assert.match(systemRunsClient, /dynamic/);
  assert.match(systemRunsClient, /ssr:\s*false/);
  assert.match(systemRunsClient, /SystemRunsRoute/);

  const systemRunsRoute = read("src/next/SystemRunsRoute.tsx");
  assert.match(systemRunsRoute, /<ClientProviders>/);
  assert.match(systemRunsRoute, /<AuthenticatedRoot>/);
  assert.match(systemRunsRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(systemRunsRoute, /<BrowserRouter/);
  assert.match(systemRunsRoute, /<AuthenticatedLayout>/);
  assert.match(systemRunsRoute, /<Routes>/);
  assert.match(systemRunsRoute, /\/systems\/:systemId\/runs/);
  assert.match(
    systemRunsRoute,
    /\/workspace\/:workspaceName\/systems\/:systemId\/runs/,
  );
  assert.match(
    systemRunsRoute,
    /\/workspaces\/:workspaceId\/systems\/:systemId\/runs/,
  );
  assert.match(systemRunsRoute, /<SystemRunsPage\s*\/>/);

  const systemRunDetailPage = read(
    "app/systems/[systemId]/runs/[runId]/page.next.tsx",
  );
  assert.match(systemRunDetailPage, /SystemRunDetailClient/);

  const workspaceSystemRunDetailPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/runs/[runId]/page.next.tsx",
  );
  assert.match(workspaceSystemRunDetailPage, /SystemRunDetailClient/);

  const workspaceIdSystemRunDetailPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/runs/[runId]/page.next.tsx",
  );
  assert.match(workspaceIdSystemRunDetailPage, /SystemRunDetailClient/);

  const systemRunDetailClient = read(
    "app/systems/[systemId]/runs/[runId]/SystemRunDetailClient.tsx",
  );
  assert.match(systemRunDetailClient, /ssr:\s*false/);
  assert.match(systemRunDetailClient, /SystemRunDetailRoute/);

  const systemRunDetailRoute = read("src/next/SystemRunDetailRoute.tsx");
  assert.match(systemRunDetailRoute, /<ClientProviders>/);
  assert.match(systemRunDetailRoute, /<AuthenticatedRoot>/);
  assert.match(systemRunDetailRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(systemRunDetailRoute, /<BrowserRouter>/);
  assert.match(systemRunDetailRoute, /<AuthenticatedLayout>/);
  assert.match(systemRunDetailRoute, /<Routes>/);
  assert.match(systemRunDetailRoute, /\/systems\/:systemId\/runs\/:runId/);
  assert.match(
    systemRunDetailRoute,
    /\/workspace\/:workspaceName\/systems\/:systemId\/runs\/:runId/,
  );
  assert.match(
    systemRunDetailRoute,
    /\/workspaces\/:workspaceId\/systems\/:systemId\/runs\/:runId/,
  );
  assert.match(systemRunDetailRoute, /<RunDetailPage\s*\/>/);

  const systemFlowsPage = read("app/systems/[systemId]/flows/page.next.tsx");
  assert.match(systemFlowsPage, /SystemFlowsClient/);

  const workspaceSystemFlowsPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/flows/page.next.tsx",
  );
  assert.match(workspaceSystemFlowsPage, /SystemFlowsClient/);

  const workspaceIdSystemFlowsPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flows/page.next.tsx",
  );
  assert.match(workspaceIdSystemFlowsPage, /SystemFlowsClient/);

  const systemFlowsClient = read(
    "app/systems/[systemId]/flows/SystemFlowsClient.tsx",
  );
  assert.match(systemFlowsClient, /"use client"/);
  assert.match(systemFlowsClient, /ssr:\s*false/);
  assert.match(systemFlowsClient, /SystemFlowsRoute/);

  const systemFlowsRoute = read("src/next/SystemFlowsRoute.tsx");
  assert.match(systemFlowsRoute, /<ClientProviders>/);
  assert.match(systemFlowsRoute, /<AuthenticatedRoot>/);
  assert.match(systemFlowsRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(systemFlowsRoute, /<BrowserRouter/);
  assert.match(systemFlowsRoute, /<AuthenticatedLayout>/);
  assert.match(systemFlowsRoute, /<Routes>/);
  assert.match(systemFlowsRoute, /\/systems\/:systemId\/flows/);
  assert.match(
    systemFlowsRoute,
    /\/workspace\/:workspaceName\/systems\/:systemId\/flows/,
  );
  assert.match(
    systemFlowsRoute,
    /\/workspaces\/:workspaceId\/systems\/:systemId\/flows/,
  );
  assert.match(systemFlowsRoute, /<SystemFlowsPage\s*\/>/);

  const workspaceIdSystemFlowDetailPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flows/[flowId]/page.next.tsx",
  );
  assert.match(workspaceIdSystemFlowDetailPage, /FlowDetailClient/);

  const workspaceNameSystemFlowDetailPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/flows/[flowId]/page.next.tsx",
  );
  assert.match(workspaceNameSystemFlowDetailPage, /FlowDetailClient/);

  const systemReportsPage = read(
    "app/systems/[systemId]/reports/page.next.tsx",
  );
  assert.match(systemReportsPage, /SystemReportsClient/);

  const systemReportsClient = read(
    "app/systems/[systemId]/reports/SystemReportsClient.tsx",
  );
  assert.match(systemReportsClient, /"use client"/);
  assert.match(systemReportsClient, /ssr:\s*false/);
  assert.match(systemReportsClient, /SystemReportsRoute/);

  const workspaceSystemReportsPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/reports/page.next.tsx",
  );
  assert.match(workspaceSystemReportsPage, /SystemReportsClient/);

  const workspaceIdSystemReportsPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/reports/page.next.tsx",
  );
  assert.match(workspaceIdSystemReportsPage, /SystemReportsClient/);

  const systemReportsRoute = read("src/next/SystemReportsRoute.tsx");
  assert.match(systemReportsRoute, /<ClientProviders>/);
  assert.match(systemReportsRoute, /<AuthenticatedRoot>/);
  assert.match(systemReportsRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(systemReportsRoute, /<BrowserRouter/);
  assert.match(systemReportsRoute, /<AuthenticatedLayout>/);
  assert.match(systemReportsRoute, /<Routes>/);
  assert.match(systemReportsRoute, /\/systems\/:systemId\/reports/);
  assert.match(
    systemReportsRoute,
    /\/workspace\/:workspaceName\/systems\/:systemId\/reports/,
  );
  assert.match(
    systemReportsRoute,
    /\/workspaces\/:workspaceId\/systems\/:systemId\/reports/,
  );
  assert.match(systemReportsRoute, /<SystemReportsPage\s*\/>/);

  const systemRunHistoryPage = read(
    "app/systems/[systemId]/runs/history/page.next.tsx",
  );
  assert.match(systemRunHistoryPage, /SystemRunHistoryClient/);

  const workspaceSystemRunHistoryPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/runs/history/page.next.tsx",
  );
  assert.match(workspaceSystemRunHistoryPage, /SystemRunHistoryClient/);

  const workspaceIdSystemRunHistoryPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/runs/history/page.next.tsx",
  );
  assert.match(workspaceIdSystemRunHistoryPage, /SystemRunHistoryClient/);

  const systemRunHistoryClient = read(
    "app/systems/[systemId]/runs/history/SystemRunHistoryClient.tsx",
  );
  assert.match(systemRunHistoryClient, /"use client"/);
  assert.match(systemRunHistoryClient, /dynamic/);
  assert.match(systemRunHistoryClient, /ssr:\s*false/);
  assert.match(systemRunHistoryClient, /SystemRunHistoryRoute/);

  const systemRunHistoryRoute = read("src/next/SystemRunHistoryRoute.tsx");
  assert.match(systemRunHistoryRoute, /<ClientProviders>/);
  assert.match(systemRunHistoryRoute, /<AuthenticatedRoot>/);
  assert.match(
    systemRunHistoryRoute,
    /<AuthenticatedRoute allowDevAuthBypass>/,
  );
  assert.match(systemRunHistoryRoute, /<BrowserRouter>/);
  assert.match(systemRunHistoryRoute, /<AuthenticatedLayout>/);
  assert.match(systemRunHistoryRoute, /<SystemRunHistoryPage\s*\/>/);
  assert.match(systemRunHistoryRoute, /\/systems\/:systemId\/runs\/history/);
  assert.match(
    systemRunHistoryRoute,
    /\/workspace\/:workspaceName\/systems\/:systemId\/runs\/history/,
  );
  assert.match(
    systemRunHistoryRoute,
    /\/workspaces\/:workspaceId\/systems\/:systemId\/runs\/history/,
  );

  const systemSettingsPage = read(
    "app/systems/[systemId]/settings/page.next.tsx",
  );
  assert.match(systemSettingsPage, /SystemSettingsClient/);

  const systemSettingsClient = read(
    "app/systems/[systemId]/settings/SystemSettingsClient.tsx",
  );
  assert.match(systemSettingsClient, /"use client"/);
  assert.match(systemSettingsClient, /dynamic/);
  assert.match(systemSettingsClient, /ssr:\s*false/);
  assert.match(systemSettingsClient, /SystemSettingsRoute/);

  const workspaceSystemSettingsPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/settings/page.next.tsx",
  );
  assert.match(workspaceSystemSettingsPage, /SystemSettingsClient/);

  const workspaceIdSystemSettingsPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/settings/page.next.tsx",
  );
  assert.match(workspaceIdSystemSettingsPage, /SystemSettingsClient/);

  const systemSettingsRoute = read("src/next/SystemSettingsRoute.tsx");
  assert.match(systemSettingsRoute, /<ClientProviders>/);
  assert.match(systemSettingsRoute, /<AuthenticatedRoot>/);
  assert.match(systemSettingsRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(systemSettingsRoute, /<BrowserRouter/);
  assert.match(systemSettingsRoute, /<AuthenticatedLayout>/);
  assert.match(systemSettingsRoute, /<SystemSettingsPage\s*\/>/);
  assert.match(systemSettingsRoute, /\/systems\/:systemId\/settings/);
  assert.match(
    systemSettingsRoute,
    /\/workspace\/:workspaceName\/systems\/:systemId\/settings/,
  );
  assert.match(
    systemSettingsRoute,
    /\/workspaces\/:workspaceId\/systems\/:systemId\/settings/,
  );

  const systemEnvironmentsPage = read(
    "app/systems/[systemId]/environments/page.next.tsx",
  );
  assert.match(systemEnvironmentsPage, /SystemEnvironmentsClient/);

  const systemEnvironmentsClient = read(
    "app/systems/[systemId]/environments/SystemEnvironmentsClient.tsx",
  );
  assert.match(systemEnvironmentsClient, /"use client"/);
  assert.match(systemEnvironmentsClient, /dynamic/);
  assert.match(systemEnvironmentsClient, /ssr:\s*false/);
  assert.match(systemEnvironmentsClient, /SystemEnvironmentsRoute/);

  const workspaceSystemEnvironmentsPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/environments/page.next.tsx",
  );
  assert.match(workspaceSystemEnvironmentsPage, /SystemEnvironmentsClient/);

  const workspaceIdSystemEnvironmentsPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/environments/page.next.tsx",
  );
  assert.match(workspaceIdSystemEnvironmentsPage, /SystemEnvironmentsClient/);

  const systemEnvironmentsRoute = read("src/next/SystemEnvironmentsRoute.tsx");
  assert.match(systemEnvironmentsRoute, /<ClientProviders>/);
  assert.match(systemEnvironmentsRoute, /<AuthenticatedRoot>/);
  assert.match(
    systemEnvironmentsRoute,
    /<AuthenticatedRoute allowDevAuthBypass>/,
  );
  assert.match(systemEnvironmentsRoute, /<BrowserRouter/);
  assert.match(systemEnvironmentsRoute, /<AuthenticatedLayout>/);
  assert.match(systemEnvironmentsRoute, /<EnvironmentsPage\s*\/>/);
  assert.match(systemEnvironmentsRoute, /\/systems\/:systemId\/environments/);
  assert.match(
    systemEnvironmentsRoute,
    /\/workspace\/:workspaceName\/systems\/:systemId\/environments/,
  );
  assert.match(
    systemEnvironmentsRoute,
    /\/workspaces\/:workspaceId\/systems\/:systemId\/environments/,
  );

  const userSettingsPage = read("app/user-settings/page.next.tsx");
  assert.match(userSettingsPage, /UserSettingsClient/);

  const userSettingsClient = read("app/user-settings/UserSettingsClient.tsx");
  assert.match(userSettingsClient, /"use client"/);
  assert.match(userSettingsClient, /dynamic/);
  assert.match(userSettingsClient, /ssr:\s*false/);
  assert.match(userSettingsClient, /UserSettingsRoute/);

  const userSettingsRoute = read("src/next/UserSettingsRoute.tsx");
  assert.match(userSettingsRoute, /<ClientProviders>/);
  assert.match(userSettingsRoute, /<AuthenticatedRoot>/);
  assert.match(userSettingsRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(userSettingsRoute, /BrowserRouter/);
  assert.match(userSettingsRoute, /<AuthenticatedLayout>/);
  assert.match(userSettingsRoute, /<UserSettingsPageRoute\s*\/>/);

  const tokenAccessPage = read("app/user-settings/token-access/page.next.tsx");
  assert.match(tokenAccessPage, /TokenAccessClient/);

  const tokenAccessClient = read(
    "app/user-settings/token-access/TokenAccessClient.tsx",
  );
  assert.match(tokenAccessClient, /"use client"/);
  assert.match(tokenAccessClient, /dynamic/);
  assert.match(tokenAccessClient, /ssr:\s*false/);
  assert.match(tokenAccessClient, /TokenAccessRoute/);

  const tokenAccessRoute = read("src/next/TokenAccessRoute.tsx");
  assert.match(tokenAccessRoute, /<ClientProviders>/);
  assert.match(tokenAccessRoute, /<AuthenticatedRoot>/);
  assert.match(tokenAccessRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(tokenAccessRoute, /BrowserRouter/);
  assert.match(tokenAccessRoute, /<AuthenticatedLayout>/);
  assert.match(tokenAccessRoute, /<TokenAccessPage\s*\/>/);

  const newWorkspacePage = read("app/[userId]/workspace/new/page.next.tsx");
  const newWorkspaceClient = read(
    "app/[userId]/workspace/new/NewWorkspaceClient.tsx",
  );
  assert.match(newWorkspacePage, /NewWorkspaceClient/);
  assert.match(newWorkspaceClient, /"use client"/);
  assert.match(newWorkspaceClient, /dynamic/);
  assert.match(newWorkspaceClient, /ssr:\s*false/);
  assert.match(newWorkspaceClient, /NewWorkspaceRoute/);

  const newWorkspaceRoute = read("src/next/NewWorkspaceRoute.tsx");
  assert.match(newWorkspaceRoute, /<ClientProviders>/);
  assert.match(newWorkspaceRoute, /<AuthenticatedRoot>/);
  assert.match(newWorkspaceRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(newWorkspaceRoute, /BrowserRouter/);
  assert.match(newWorkspaceRoute, /<AuthenticatedLayout>/);
  assert.match(newWorkspaceRoute, /<NewWorkspacePage\s*\/>/);

  const mcpAuthorizationPage = read("app/oauth/mcp/authorize/page.next.tsx");
  const mcpAuthorizationClient = read(
    "app/oauth/mcp/authorize/McpAuthorizationClient.tsx",
  );
  assert.match(mcpAuthorizationPage, /McpAuthorizationClient/);
  assert.match(mcpAuthorizationClient, /"use client"/);
  assert.match(mcpAuthorizationClient, /dynamic/);
  assert.match(mcpAuthorizationClient, /ssr:\s*false/);
  assert.match(mcpAuthorizationClient, /McpAuthorizationRoute/);

  const mcpAuthorizationRoute = read("src/next/McpAuthorizationRoute.tsx");
  assert.match(mcpAuthorizationRoute, /<ClientProviders>/);
  assert.match(mcpAuthorizationRoute, /<McpAuthorizationPage\s*\/>/);

  const clientProviders = read("src/next/ClientProviders.tsx");
  assert.match(clientProviders, /initializeBrowserTelemetry/);
  assert.match(clientProviders, /initializeThemeMode/);
  assert.match(clientProviders, /<QueryClientProvider/);
  assert.match(clientProviders, /<I18nProvider>/);
  assert.match(clientProviders, /<Notifications\s*\/>/);

  const authCallbackRoute = read("src/next/AuthCallbackRoute.tsx");
  assert.match(authCallbackRoute, /<ClientProviders>/);
  assert.match(authCallbackRoute, /<AuthenticatedRoot\s*\/>/);

  const callbackPage = read("app/callback/page.next.tsx");
  const callbackClient = read("app/callback/CallbackClient.tsx");
  const authCallbackPage = read("app/auth/callback/page.next.tsx");
  const authCallbackClient = read("app/auth/callback/AuthCallbackClient.tsx");
  assert.match(callbackPage, /CallbackClient/);
  assert.match(callbackClient, /"use client"/);
  assert.match(callbackClient, /dynamic/);
  assert.match(callbackClient, /ssr:\s*false/);
  assert.match(callbackClient, /AuthCallbackRoute/);
  assert.match(authCallbackPage, /AuthCallbackClient/);
  assert.match(authCallbackClient, /"use client"/);
  assert.match(authCallbackClient, /dynamic/);
  assert.match(authCallbackClient, /ssr:\s*false/);
  assert.match(authCallbackClient, /AuthCallbackRoute/);

  const assistantPage = read("app/assistant/page.next.tsx");
  assert.match(assistantPage, /AssistantClient/);

  const assistantClient = read("app/assistant/AssistantClient.tsx");
  assert.match(assistantClient, /"use client"/);
  assert.match(assistantClient, /ssr:\s*false/);
  assert.match(assistantClient, /AssistantRoute/);

  const assistantRoute = read("src/next/AssistantRoute.tsx");
  assert.match(assistantRoute, /<ClientProviders>/);
  assert.match(assistantRoute, /<AuthenticatedRoot>/);
  assert.match(assistantRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(assistantRoute, /BrowserRouter/);
  assert.match(assistantRoute, /AgentAssistantPage/);

  const onboardingPage = read("app/onboarding/page.next.tsx");
  assert.match(onboardingPage, /OnboardingClient/);

  const onboardingClient = read("app/onboarding/OnboardingClient.tsx");
  assert.match(onboardingClient, /"use client"/);
  assert.match(onboardingClient, /dynamic/);
  assert.match(onboardingClient, /ssr:\s*false/);
  assert.match(onboardingClient, /OnboardingRoute/);

  const onboardingRoute = read("src/next/OnboardingRoute.tsx");
  assert.match(onboardingRoute, /<ClientProviders>/);
  assert.match(onboardingRoute, /<AuthenticatedRoot>/);
  assert.match(onboardingRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(onboardingRoute, /BrowserRouter/);
  assert.match(onboardingRoute, /<AuthenticatedLayout>/);
  assert.match(onboardingRoute, /<OnboardingPage\s*\/>/);

  const releaseReviewPage = read("app/release-review/page.next.tsx");
  assert.match(releaseReviewPage, /ReleaseReviewClient/);

  const releaseReviewClient = read(
    "app/release-review/ReleaseReviewClient.tsx",
  );
  assert.match(releaseReviewClient, /"use client"/);
  assert.match(releaseReviewClient, /dynamic/);
  assert.match(releaseReviewClient, /ssr:\s*false/);
  assert.match(releaseReviewClient, /ReleaseReviewRoute/);

  const releaseReviewRoute = read("src/next/ReleaseReviewRoute.tsx");
  assert.match(releaseReviewRoute, /<ClientProviders>/);
  assert.match(releaseReviewRoute, /<AuthenticatedRoot>/);
  assert.match(releaseReviewRoute, /<AuthenticatedRoute allowDevAuthBypass>/);
  assert.match(releaseReviewRoute, /BrowserRouter/);
  assert.match(releaseReviewRoute, /<AuthenticatedLayout>/);
  assert.match(releaseReviewRoute, /<ReleaseReviewPage\s*\/>/);

  const confidenceSpeedometerPage = read(
    "app/confidence-speedometer/ConfidenceSpeedometerClient.tsx",
  );
  assert.match(confidenceSpeedometerPage, /"use client"/);
  assert.match(confidenceSpeedometerPage, /ssr:\s*false/);
  assert.match(confidenceSpeedometerPage, /ConfidenceSpeedometerRoute/);

  const confidenceSpeedometerRoute = read(
    "src/next/ConfidenceSpeedometerRoute.tsx",
  );
  assert.match(confidenceSpeedometerRoute, /<ClientProviders>/);
  assert.match(confidenceSpeedometerRoute, /<AuthenticatedRoot>/);
  assert.match(
    confidenceSpeedometerRoute,
    /<AuthenticatedRoute allowDevAuthBypass>/,
  );
  assert.match(confidenceSpeedometerRoute, /BrowserRouter/);
  assert.match(confidenceSpeedometerRoute, /<AuthenticatedLayout>/);
  assert.match(confidenceSpeedometerRoute, /<ConfidenceSpeedometerPage\s*\/>/);

  const authenticatedLayout = read("src/app/layout.tsx");
  assert.match(authenticatedLayout, /export function AuthenticatedLayout/);
  assert.match(authenticatedLayout, /children: ReactNode/);
  assert.match(authenticatedLayout, /<AuthenticatedLayout>/);

  const authenticatedApp = read("src/auth/AuthenticatedApp.tsx");
  const authenticatedRoute = read("src/auth/AuthenticatedRoute.tsx");
  const developmentAuthBypass = read("src/auth/DevelopmentAuthBypass.tsx");
  assert.match(authenticatedRoute, /export function AuthenticatedRoute/);
  assert.match(
    authenticatedRoute,
    /allowDevAuthBypass && devAuthBypassEnabled/,
  );
  assert.match(
    developmentAuthBypass,
    /fallbackWorkspaceIds=\{\["development"\]\}/,
  );
  assert.match(authenticatedApp, /<AuthenticatedRoute>/);
  assert.match(authenticatedApp, /<RouterProvider router=\{router\}\s*\/>/);

  const legacyApp = read("src/next/LegacyApp.tsx");
  assert.match(legacyApp, /<App\s*\/>/);
  assert.match(legacyApp, /ClientProviders/);
  assert.doesNotMatch(legacyApp, /<QueryClientProvider/);

  const viteEntrypoint = read("src/main.tsx");
  assert.match(viteEntrypoint, /ClientProviders/);
  assert.doesNotMatch(viteEntrypoint, /<QueryClientProvider/);
});
