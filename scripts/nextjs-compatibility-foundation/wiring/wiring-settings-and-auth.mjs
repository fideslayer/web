import assert from "node:assert/strict";
import { read } from "../read.mjs";

/** Route wiring: environments, user settings, workspaces and OAuth. */
export function checkWiringSettingsAndAuth() {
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

  const namedWorkspaceSystemSettingsPage = read(
    "app/[workspaceName]/systems/[systemId]/settings/page.next.tsx",
  );
  assert.match(namedWorkspaceSystemSettingsPage, /SystemSettingsClient/);

  const workspaceIdSystemSettingsPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/settings/page.next.tsx",
  );
  assert.match(workspaceIdSystemSettingsPage, /SystemSettingsClient/);

  const systemSettingsRoute = read(
    "src/next/system-routes/SystemSettingsRoute.tsx",
  );

  assert.match(systemSettingsRoute, /<SystemSettingsPage\s*\/>/);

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

  const namedWorkspaceSystemEnvironmentsPage = read(
    "app/[workspaceName]/systems/[systemId]/environments/page.next.tsx",
  );
  assert.match(
    namedWorkspaceSystemEnvironmentsPage,
    /SystemEnvironmentsClient/,
  );

  const namedWorkspaceSystemPage = read(
    "app/[workspaceName]/systems/[systemId]/page.next.tsx",
  );
  assert.match(namedWorkspaceSystemPage, /SystemClient/);

  const workspaceIdSystemEnvironmentsPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/environments/page.next.tsx",
  );
  assert.match(workspaceIdSystemEnvironmentsPage, /SystemEnvironmentsClient/);

  const systemEnvironmentsRoute = read(
    "src/next/system-routes/SystemEnvironmentsRoute.tsx",
  );

  assert.match(systemEnvironmentsRoute, /<EnvironmentsPage\s*\/>/);

  const userSettingsPage = read("app/user-settings/page.next.tsx");
  assert.match(userSettingsPage, /UserSettingsClient/);

  const userSettingsClient = read("app/user-settings/UserSettingsClient.tsx");
  assert.match(userSettingsClient, /"use client"/);
  assert.match(userSettingsClient, /dynamic/);
  assert.match(userSettingsClient, /ssr:\s*false/);
  assert.match(userSettingsClient, /UserSettingsRoute/);

  const userSettingsRoute = read(
    "src/next/account-routes/UserSettingsRoute.tsx",
  );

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

  const tokenAccessRoute = read("src/next/account-routes/TokenAccessRoute.tsx");

  assert.match(tokenAccessRoute, /<TokenAccessPage\s*\/>/);

  const newWorkspacePage = read(
    "app/[workspaceName]/workspace/new/page.next.tsx",
  );
  const newWorkspaceClient = read(
    "app/[workspaceName]/workspace/new/NewWorkspaceClient.tsx",
  );
  assert.match(newWorkspacePage, /NewWorkspaceClient/);
  assert.match(newWorkspaceClient, /"use client"/);
  assert.match(newWorkspaceClient, /dynamic/);
  assert.match(newWorkspaceClient, /ssr:\s*false/);
  assert.match(newWorkspaceClient, /NewWorkspaceRoute/);

  const newWorkspaceRoute = read(
    "src/next/workspace-routes/NewWorkspaceRoute.tsx",
  );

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

  // The page is lazy-loaded so its copy stays out of the shared bundle.
  assert.match(mcpAuthorizationRoute, /lazy\(/);
  assert.match(
    mcpAuthorizationRoute,
    /import\("\.\.\/components\/McpAuthorizationPage\/McpAuthorizationPage"\)/,
  );
  assert.match(mcpAuthorizationRoute, /<LazyMcpAuthorizationPage\b/);

  const clientProviders = read("src/next/ClientProviders.tsx");
  assert.match(clientProviders, /initializeBrowserTelemetry/);
  assert.match(clientProviders, /initializeThemeMode/);
  assert.match(clientProviders, /<QueryClientProvider/);
  assert.match(clientProviders, /<I18nProvider>/);
  assert.match(clientProviders, /<Notifications\s*\/>/);

  const authCallbackRoute = read(
    "src/next/account-routes/AuthCallbackRoute.tsx",
  );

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

  assert.match(assistantRoute, /AgentAssistantPage/);

  const onboardingPage = read("app/onboarding/page.next.tsx");
  assert.match(onboardingPage, /OnboardingClient/);

  const onboardingClient = read("app/onboarding/OnboardingClient.tsx");
  assert.match(onboardingClient, /"use client"/);
  assert.match(onboardingClient, /dynamic/);
  assert.match(onboardingClient, /ssr:\s*false/);
  assert.match(onboardingClient, /OnboardingRoute/);

  const onboardingRoute = read("src/next/entry-routes/OnboardingRoute.tsx");

  assert.match(onboardingRoute, /<OnboardingPage\s*\/>/);

  const releaseReviewPage = read("app/release-review/page.next.tsx");
  assert.match(releaseReviewPage, /ReleaseReviewClient/);

  const releaseReviewClient = read(
    "app/release-review/ReleaseReviewClient.tsx",
  );
  assert.match(releaseReviewClient, /"use client"/);
  assert.match(releaseReviewClient, /dynamic/);
  assert.match(releaseReviewClient, /ssr:\s*false/);
}
