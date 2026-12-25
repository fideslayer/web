import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { test } from "vitest";

const appRoot = fileURLToPath(new URL("../..", import.meta.url));

async function source(path) {
  // All paths are fixed repository-local fixtures.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  return readFile(new URL(path, `file://${appRoot}/`), "utf8");
}

test("Auth0 config is driven by Vite env and includes audience", async () => {
  const config = await source("src/auth/config/authConfig.ts");

  assert.match(config, /VITE_AUTH0_DOMAIN/);
  assert.match(config, /VITE_AUTH0_CLIENT_ID/);
  assert.match(config, /VITE_AUTH0_AUDIENCE/);
  assert.match(config, /authorizationParams/);
  assert.match(config, /audience/);
  assert.doesNotMatch(config, /connection:/);
  assert.match(config, /\/auth\/callback/);
  assert.match(config, /auth0Config: Auth0RuntimeConfig \| null/);
  assert.match(config, /VITE_DEV_AUTH_BYPASS/);
});

test("API client sends scoped registry tokens, never the Auth0 token", async () => {
  const api = await source("src/api-client/apiClient.ts");

  assert.match(api, /setAccessTokenProvider/);
  // The call passes the request signal, so a cancelled query stops waiting for a workspace.
  assert.match(api, /getRegistryAccess\(\{\s*signal: init\?\.signal/);
  assert.doesNotMatch(
    api,
    /localStorage\.getItem\(["']fideslayer\.auth\.jwt["']\)/,
  );
});

test("system member management uses the global Auth0 session", async () => {
  const manager = await source(
    "src/components/SettingsPage/system-members/SystemMembersManager.tsx",
  );

  assert.doesNotMatch(manager, /authToken/);
  assert.doesNotMatch(
    manager,
    /localStorage\.getItem\(["']fideslayer\.authToken["']\)/,
  );
});

test("app shell uses in-app passwordless email login", async () => {
  const app = await source("src/auth/route-guards/AuthenticatedRoot.tsx");
  const authenticatedApp = await source(
    "src/auth/route-guards/AuthenticatedRoute.tsx",
  );
  const authRedirect = await source("src/auth/auth-redirect.ts");
  const authScreen = await source("src/auth/screens/AuthScreen.tsx");
  // The lazy sign-in view opens the in-app code entry; email-code.ts makes the Auth0 calls.
  const universalSignIn = await source(
    "src/auth/universal-email-sign-in/UniversalEmailSignInView.tsx",
  );
  const emailCode = await source("src/auth/email-code.ts");
  const codeEntry = await source(
    "src/auth/email-sign-in/EmailCodeEntryOnDemand.ts",
  );

  assert.doesNotMatch(app, /skipRedirectCallback/);
  assert.match(app, /onRedirectCallback = restoreAuthRedirectPath/);
  assert.match(authRedirect, /returnTo\?\.startsWith\(["']\/["']\)/);
  assert.match(authRedirect, /!returnTo\.startsWith\(["']\/\/["']\)/);
  assert.match(authRedirect, /location\.replace\(safeReturnTo\)/);
  assert.match(authenticatedApp, /isAuthenticated/);
  assert.match(authenticatedApp, /setAccessTokenProvider/);
  assert.match(authenticatedApp, /loginWithRedirect/);
  assert.match(universalSignIn, /LazyEmailCodeEntry/);
  assert.match(
    codeEntry,
    /import\(["']\.\.\/email-code-entry\/EmailCodeEntry["']\)/,
  );
  assert.match(emailCode, /connection:\s*["']email["']/);
  assert.match(emailCode, /redirect_uri:\s*auth0RedirectUri/);
  assert.doesNotMatch(authenticatedApp, /auth0-js/);
  assert.doesNotMatch(authenticatedApp, /PasswordlessSignIn/);
  assert.match(authScreen, /useTranslation/);
});

test("Auth0 owns the persisted browser session and token refresh", async () => {
  // Auth0Provider props live in auth0-session.tsx, which AuthenticatedRoot mounts.
  const app = [
    await source("src/auth/route-guards/AuthenticatedRoot.tsx"),
    await source("src/auth/session/auth0-session.tsx"),
  ].join("\n");
  const authenticatedRoute = await source(
    "src/auth/route-guards/AuthenticatedRoute.tsx",
  );
  const authenticatedSessionProviders = await source(
    "src/auth/route-guards/AuthenticatedSessionProviders.tsx",
  );
  const authenticatedApp = `${authenticatedRoute}\n${authenticatedSessionProviders}`;
  const applicationLayout = await source("src/next/ApplicationLayout.tsx");
  const refreshingToken = await source(
    "src/auth/use-refreshing-access-token.ts",
  );
  const apiTokenProvider = await source("src/auth/use-api-token-provider.ts");

  assert.match(app, /cacheLocation="localstorage"/);
  assert.match(app, /useRefreshTokens/);
  assert.match(
    applicationLayout,
    /<AuthenticatedRoute allowDevAuthBypass>[\s\S]*<\/AuthenticatedRoute>/,
    "product routes must remain reachable when the optional agent token is unavailable",
  );
  assert.doesNotMatch(authenticatedApp, /if \(!agentToken\)/);
  assert.match(authenticatedApp, /error: agentTokenError/);
  assert.match(authenticatedApp, /tokenError=\{agentTokenError\}/);
  assert.match(refreshingToken, /getAccessTokenSilently/);
  assert.match(refreshingToken, /setTimeout/);
  assert.match(refreshingToken, /refreshIntervalMs/);
  assert.match(authenticatedApp, /useApiTokenProvider/);
  assert.match(apiTokenProvider, /setAccessTokenProvider/);
  assert.match(
    apiTokenProvider,
    /const token = await getAccessTokenSilently\(\s*accessTokenOptions\(auth0Config\?\.audience\),\s*\)/,
    "authenticated routes must acquire an API-audience token before becoming ready",
  );
  assert.match(
    apiTokenProvider,
    /authTokenAcquisitionSucceeded\(\)/,
    "API readiness must be recorded in Redux after successful API token acquisition",
  );
  assert.match(
    apiTokenProvider,
    /authTokenAcquisitionFailed\(/,
    "API token failures must be recorded in Redux for recovery",
  );
});

test("explicit dev preview mode can render the product without Auth0 config", async () => {
  const authenticatedRoute = await source(
    "src/auth/route-guards/AuthenticatedRoute.tsx",
  );
  const applicationLayout = await source("src/next/ApplicationLayout.tsx");
  const config = await source("src/auth/config/authConfig.ts");
  const environmentTypes = await source("src/types/vite-env.d.ts");

  assert.match(config, /VITE_DEV_AUTH_BYPASS/);
  assert.match(config, /devAuthBypassEnabled/);
  assert.match(environmentTypes, /VITE_DEV_AUTH_BYPASS/);
  assert.match(authenticatedRoute, /devAuthBypassEnabled/);
  assert.match(applicationLayout, /<AuthenticatedRoute allowDevAuthBypass>/);
});

test("the assistant token requests both read and write scopes", async () => {
  const authenticatedRoute = await source(
    "src/auth/route-guards/AuthenticatedRoute.tsx",
  );
  const assistantAccessToken = await source(
    "src/auth/assistant-auth/use-assistant-access-token.ts",
  );
  const assistantAuthorization = await source(
    "src/auth/assistant-auth/use-assistant-authorization.ts",
  );
  const config = await source("src/auth/config/authConfig.ts");

  assert.match(
    config,
    /assistantAuthorizationScope = ["']fideslayer:read fideslayer:write["']/,
  );
  assert.match(
    authenticatedRoute,
    /useAssistantAccessToken\(\s*isAuthenticated,\s*getAccessTokenSilently,\s*auth0Config\?\.agentMcpAudience,/,
    "the initial and refreshed assistant token call must go through the shared read+write scope hook",
  );
  assert.match(
    assistantAccessToken,
    /useRefreshingAccessToken\(\s*enabled,\s*getAccessTokenSilently,\s*audience,\s*assistantAuthorizationScope,/,
    "the assistant token hook must request the shared read+write scope",
  );
  assert.match(
    assistantAuthorization,
    /scope: `\$\{auth0AuthorizationScope\} \$\{assistantAuthorizationScope\}`/,
    "the Auth0 consent/reconnect redirect must request the shared read+write scope",
  );
});
