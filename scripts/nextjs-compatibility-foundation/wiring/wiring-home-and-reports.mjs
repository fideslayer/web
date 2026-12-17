import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { read } from "../read.mjs";

/** Route wiring: health check, home, reports and new report. */
export function checkWiringHomeAndReports() {
  const config = read("next.config.mjs");
  assert.match(config, /api\/copilotkit/);
  assert.match(config, /output:\s*"standalone"/);
  assert.match(config, /auth\/v1\/workspaces/);
  assert.match(config, /oauth-authorization-server/);
  assert.equal(
    existsSync(new URL("../../../pages/api/healthz.next.ts", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/api/internal/auth/workspaces/[[...path]].next.ts",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/api/oauth-authorization-server.next.ts",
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

  const errorBoundary = read("src/app/error-pages/error-boundary.tsx");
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

  const workspaceHomePage = read("app/[workspaceName]/page.next.tsx");
  assert.match(workspaceHomePage, /HomeClient/);

  const homeRoute = read("src/next/entry-routes/HomeRoute.tsx");

  assert.match(homeRoute, /<HomePage/);

  assert.match(homeRoute, /<HomePage\s*\/>/);

  const reportsPage = read("app/reports/page.next.tsx");
  assert.match(reportsPage, /ReportsClient/);

  const workspaceReportsPage = read(
    "app/[workspaceName]/reports/page.next.tsx",
  );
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

  const reportsRoute = read("src/next/report-routes/ReportsRoute.tsx");

  assert.match(reportsRoute, /<ReportsPage\s*\/>/);

  const newReportPage = read("app/reports/new/page.next.tsx");
  assert.match(newReportPage, /NewReportClient/);

  const workspaceNewReportPage = read(
    "app/[workspaceName]/reports/new/page.next.tsx",
  );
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

  const newReportRoute = read("src/next/workspace-routes/NewReportRoute.tsx");

  assert.match(
    newReportRoute,
    /<NewReportPage\s+routeSystemId=\{systemId\}\s*\/>/,
  );

  const reportDetailPage = read("app/reports/[reportId]/page.next.tsx");
  assert.match(reportDetailPage, /ReportDetailClient/);

  const workspaceReportDetailPage = read(
    "app/[workspaceName]/reports/[reportId]/page.next.tsx",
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

  const namedWorkspaceSystemReportDetailPage = read(
    "app/[workspaceName]/systems/[systemId]/reports/[reportId]/page.next.tsx",
  );
  assert.match(namedWorkspaceSystemReportDetailPage, /ReportDetailClient/);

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

  const reportDetailRoute = read(
    "src/next/report-routes/ReportDetailRoute.tsx",
  );

  assert.match(reportDetailRoute, /<EditReportPage\s*\/>/);

  const newRunPage = read("app/runs/new/page.next.tsx");
  assert.match(newRunPage, /NewRunClient/);

  const newRunClient = read("app/runs/new/NewRunClient.tsx");
  assert.match(newRunClient, /"use client"/);
  assert.match(newRunClient, /dynamic/);
  assert.match(newRunClient, /ssr:\s*false/);
  assert.match(newRunClient, /NewRunRoute/);

  const workspaceNewRunPage = read(
    "app/[workspaceName]/runs/new/page.next.tsx",
  );
  const workspaceNewRunClient = read(
    "app/[workspaceName]/runs/new/WorkspaceNewRunClient.tsx",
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
}
