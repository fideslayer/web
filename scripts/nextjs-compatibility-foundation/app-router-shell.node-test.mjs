import assert from "node:assert/strict";
import { read } from "./read.mjs";
import { test } from "node:test";

const routeDir = (name) => {
  if (name === "McpAuthorizationRoute") return "mcp-authorization-route/";
  return ["SystemReportsRoute", "SystemRunsRoute"].includes(name)
    ? "system-routes/"
    : "";
};

test("App Router owns one persistent protected shell and every page transition", () => {
  const layout = read("app/layout.next.tsx");
  assert.match(layout, /<ApplicationClient>\{children\}<\/ApplicationClient>/);
  const application = read("src/next/ApplicationLayout.tsx");
  for (const boundary of [
    "ClientProviders",
    "AuthenticatedRoot",
    "AuthenticatedRoute",
    "AuthenticatedLayout",
  ])
    assert.ok(application.includes(`<${boundary}`));
  assert.match(application, /router\.replace/);
  assert.doesNotMatch(
    application,
    /react-router-dom|location\.(assign|replace)/,
  );
  for (const name of [
    "AssistantRoute",
    "AuthCallbackRoute",
    "FlowRoute",
    "HomeRoute",
    "McpAuthorizationRoute",
    "NewReportRoute",
    "NewRunRoute",
    "NewSystemFlowRoute",
    "NewSystemRoute",
    "NewWorkspaceRoute",
    "OnboardingRoute",
    "ReleaseReviewRoute",
    "ReportDetailRoute",
    "ReportsRoute",
    "RunDetailRoute",
    "SettingsRoute",
    "SystemCreationDoneRoute",
    "SystemEnvironmentsRoute",
    "SystemFlowRoute",
    "SystemFlowsRoute",
    "SystemReportsRoute",
    "SystemRoute",
    "SystemRunDetailRoute",
    "SystemRunHistoryRoute",
    "SystemRunsRoute",
    "SystemSettingsRoute",
    "TokenAccessRoute",
    "UserSettingsRoute",
  ]) {
    assert.doesNotMatch(
      read(`src/next/${routeDir(name)}${name}.tsx`),
      /BrowserRouter|react-router-dom|<Routes>|<AuthenticatedLayout>/,
    );
  }
  const navigation = read("src/app/system-navigation/SystemNavigation.tsx");
  assert.match(navigation, /next\/link/);
  assert.match(navigation, /usePathname/);
  assert.equal((navigation.match(/aria-current=/g) ?? []).length, 7);
  assert.doesNotMatch(read("next.config.mjs"), /legacyNextAliases/);
});
