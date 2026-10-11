// Route screenshots live beside the App Router page.next.tsx they capture
// (app/<route>/screenshots/<state>.<viewport>.png).
// Alias routes that render the exact same client component as a canonical
// route (see app/workspace/[workspaceName]/systems/[systemId]/**) are not
// captured a second time to avoid identical duplicate baselines.
export const routes = [
  {
    path: "/oauth/mcp/authorize?client_id=storybook-client&redirect_uri=http%3A%2F%2Flocalhost%3A6274%2Foauth%2Fcallback&response_type=code&scope=openid%20fideslayer%3Aread%20fideslayer%3Awrite&state=storybook-state&code_challenge=storybook-challenge&code_challenge_method=S256",
    output: "app/oauth/mcp/authorize/screenshots/mcp-permission-page.png",
  },
  { path: "/", output: "app/screenshots/home.png" },
  {
    path: "/development",
    output: "app/[workspaceName]/screenshots/default.png",
  },
  {
    path: "/workspace/development/systems/demo-system",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/screenshots/default.png",
    viewport: "mobile",
  },
  {
    path: "/workspace/development/systems/demo-system/flow/new",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/flow/new/screenshots/default.png",
  },
  {
    path: "/development/systems/new",
    output: "app/[workspaceName]/systems/new/screenshots/default.png",
  },
  {
    path: "/development/systems/new/done?systemId=demo-system",
    output: "app/[workspaceName]/systems/new/done/screenshots/default.png",
  },
  {
    path: "/development/systems/new/done?systemId=demo-system&alreadyExisted=true",
    output:
      "app/[workspaceName]/systems/new/done/screenshots/already-exists.png",
  },
  {
    path: "/development/flows/flow-demo?returnTo=%2Fworkspace%2Fdevelopment%2Fsystems%2Fdemo-system%2Fflows%3Fquery%3Dcheckout",
    output:
      "app/[workspaceName]/flows/[flowId]/screenshots/workspace-scoped.png",
  },
  {
    path: "/workspace/development/systems/demo-system",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/screenshots/default.png",
  },
  {
    path: "/workspace/development/systems/demo-system",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/screenshots/run-status-summary.png",
    scrollToHeading: "Runs",
  },
  {
    path: "/dynamic-dashboard",
    output: "app/dynamic-dashboard/screenshots/default.png",
  },
  {
    path: "/dynamic-dashboard",
    output: "app/dynamic-dashboard/screenshots/default.png",
    viewport: "mobile",
  },
  {
    path: "/dynamic-dashboard",
    output: "app/dynamic-dashboard/screenshots/expanded.png",
    spatialExpanded: true,
  },
  {
    path: "/dynamic-dashboard",
    output: "app/dynamic-dashboard/screenshots/pinned.png",
    spatialPinned: true,
  },
  {
    path: "/dynamic-dashboard?dashboardFixture=systems-picker",
    output: "app/dynamic-dashboard/screenshots/systems-picker.png",
  },
  {
    path: "/dynamic-dashboard?dashboardFixture=systems-picker",
    output: "app/dynamic-dashboard/screenshots/systems-picker.png",
    viewport: "mobile",
  },
  {
    path: "/dynamic-dashboard?dashboardFixture=clock",
    output: "app/dynamic-dashboard/screenshots/clock-fixture.png",
  },
  {
    // A center-column clock and the complete assistant fit together on mobile.
    // Side-column navigation is covered by the physical-grid browser tests.
    path: "/dynamic-dashboard?dashboardFixture=clock&clockHome=12",
    output: "app/dynamic-dashboard/screenshots/clock-fixture.png",
    viewport: "mobile",
  },
  {
    path: "/development/reports",
    output: "app/[workspaceName]/reports/screenshots/workspace-scoped.png",
  },
  {
    path: "/development/reports/report-checkout?returnTo=%2Fworkspace%2Fdevelopment%2Fsystems%2Fdemo-system%2Freports%3Fquery%3Dcheckout",
    output:
      "app/[workspaceName]/reports/[reportId]/screenshots/system-return.png",
  },
  {
    path: "/runs/run-demo",
    output: "app/runs/[runId]/screenshots/default.png",
  },
  {
    path: "/workspace/development/systems/demo-system/runs/run-demo",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/runs/[runId]/screenshots/system-scoped.png",
  },
  { path: "/settings", output: "app/settings/screenshots/default.png" },
  {
    path: "/workspace/development/systems/demo-system/settings",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/settings/screenshots/default.png",
    viewport: "mobile",
  },
  {
    path: "/user-settings",
    output: "app/user-settings/screenshots/default.png",
  },
  {
    path: "/user-settings/token-access",
    output: "app/user-settings/token-access/screenshots/default.png",
  },
  {
    // Real route folder is app/[workspaceName]/workspace/new — the legacy path
    // invented a [userId] folder that does not exist in the App Router tree.
    path: "/auth0%7Cowner/workspace/new",
    output: "app/[workspaceName]/workspace/new/screenshots/default.png",
  },
  {
    path: "/workspace/development/systems/demo-system/environments",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/environments/screenshots/default.png",
  },
  {
    path: "/workspace/development/systems/demo-system/environments",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/environments/screenshots/default.png",
    viewport: "mobile",
  },
  {
    path: "/workspace/development/systems/demo-system/settings",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/settings/screenshots/default.png",
  },
  {
    path: "/workspace/development/systems/demo-system/flows",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/flows/screenshots/default.png",
  },
  {
    path: "/workspace/development/systems/empty-system/flows",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/flows/screenshots/empty.png",
  },
  {
    path: "/workspace/development/systems/demo-system/reports",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/reports/screenshots/default.png",
  },
  {
    path: "/workspace/development/systems/demo-system/runs",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/runs/screenshots/default.png",
  },
  {
    path: "/workspace/development/systems/demo-system/runs",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/runs/screenshots/default.png",
    viewport: "mobile",
  },
  {
    path: "/workspace/development/systems/empty-system/runs",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/runs/screenshots/empty.png",
  },
  {
    path: "/workspace/development/systems/demo-system/runs/history",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/runs/history/screenshots/default.png",
  },
  {
    path: "/workspace/development/systems/demo-system/runs/history?attention=1",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/runs/history/screenshots/attention.png",
  },
  {
    path: "/workspace/development/systems/empty-system/runs/history",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/runs/history/screenshots/empty.png",
  },
  {
    path: "/release-review",
    output: "app/release-review/screenshots/default.png",
  },
  {
    path: "/workspace/development/systems/demo-system/flows/flow-demo",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/flows/[flowId]/screenshots/default.png",
    flowDiagram: "empty",
  },
  {
    path: "/workspace/development/systems/demo-system/flows/flow-diagram",
    output:
      "app/workspace/[workspaceName]/systems/[systemId]/flows/[flowId]/screenshots/saved-diagram.png",
    flowDiagram: "saved",
  },
  { path: "/assistant", output: "app/assistant/screenshots/default.png" },
];

export const viewportSizes = {
  desktop: { width: 1440, height: 1000 },
  mobile: { width: 390, height: 844 },
};

export function viewportSuffix(route) {
  return route.viewport ?? "desktop";
}

export function outputPathFor(route) {
  return route.output.replace(/\.png$/, `.${viewportSuffix(route)}.png`);
}

export const uniqueRoutePaths = [...new Set(routes.map((route) => route.path))];
