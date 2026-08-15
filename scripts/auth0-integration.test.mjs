import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "vitest";
import { fileURLToPath } from "node:url";

const appRoot = fileURLToPath(new URL("..", import.meta.url));

async function source(path) {
  return readFile(new URL(path, `file://${appRoot}/`), "utf8");
}

test("Auth0 config is driven by Vite env and includes audience", async () => {
  const config = await source("src/auth/authConfig.ts");

  assert.match(config, /VITE_AUTH0_DOMAIN/);
  assert.match(config, /VITE_AUTH0_CLIENT_ID/);
  assert.match(config, /VITE_AUTH0_AUDIENCE/);
  assert.match(config, /authorizationParams/);
  assert.match(config, /audience/);
  assert.match(config, /connection:\s*["']email["']/);
  assert.match(config, /\/auth\/callback/);
  assert.match(
    config,
    /typeof globalThis\.location === "undefined"/,
    "the framework development server must be able to import auth config without a browser location",
  );
  assert.match(config, /auth0Config: Auth0RuntimeConfig \| null/);
  assert.match(config, /VITE_DEV_AUTH_BYPASS/);
});

test("API client obtains bearer tokens from the Auth0 token provider", async () => {
  const api = await source("src/apiClient.ts");

  assert.match(api, /setAccessTokenProvider/);
  assert.match(api, /accessTokenProvider\?\.\(\)/);
  assert.doesNotMatch(
    api,
    /localStorage\.getItem\(["']fideslayer\.auth\.jwt["']\)/,
  );
});

test("system member management uses the global Auth0 session", async () => {
  const manager = await source(
    "src/components/SettingsPage/SystemMembersManager.tsx",
  );

  assert.doesNotMatch(manager, /authToken/);
  assert.doesNotMatch(
    manager,
    /localStorage\.getItem\(["']fideslayer\.authToken["']\)/,
  );
});

test("app shell uses provider-hosted passwordless email login", async () => {
  const app = await source("src/App.tsx");
  const authenticatedApp = await source("src/auth/AuthenticatedApp.tsx");
  const authRedirect = await source("src/auth/auth-redirect.ts");
  const authScreen = await source("src/auth/AuthScreen.tsx");
  const universalSignIn = await source("src/auth/UniversalEmailSignIn.tsx");

  assert.doesNotMatch(app, /skipRedirectCallback/);
  assert.match(app, /onRedirectCallback=\{restoreAuthRedirectPath\}/);
  assert.match(authRedirect, /returnTo\?\.startsWith\(["']\/["']\)/);
  assert.match(authRedirect, /!returnTo\.startsWith\(["']\/\/["']\)/);
  assert.match(authRedirect, /location\.replace\(safeReturnTo\)/);
  assert.match(authenticatedApp, /isAuthenticated/);
  assert.match(authenticatedApp, /setAccessTokenProvider/);
  assert.match(authenticatedApp, /loginWithRedirect/);
  assert.match(universalSignIn, /connection:\s*["']email["']/);
  assert.match(universalSignIn, /login_hint:\s*email\.trim\(\)/);
  assert.match(universalSignIn, /redirect_uri:\s*auth0RedirectUri/);
  assert.doesNotMatch(authenticatedApp, /auth0-js/);
  assert.doesNotMatch(authenticatedApp, /PasswordlessSignIn/);
  assert.match(authScreen, /useTranslation/);
});

test("Auth0 owns the persisted browser session and token refresh", async () => {
  const app = await source("src/App.tsx");
  const authenticatedApp = await source("src/auth/AuthenticatedApp.tsx");
  const refreshingToken = await source(
    "src/auth/use-refreshing-access-token.ts",
  );

  assert.match(app, /cacheLocation="localstorage"/);
  assert.match(app, /useRefreshTokens/);
  assert.match(app, /<Outlet \/>/);
  assert.doesNotMatch(authenticatedApp, /if \(!agentToken\)/);
  assert.doesNotMatch(authenticatedApp, /tokenError/);
  assert.match(refreshingToken, /getAccessTokenSilently/);
  assert.match(refreshingToken, /setTimeout/);
  assert.match(refreshingToken, /refreshIntervalMs/);
  assert.match(authenticatedApp, /setAccessTokenProvider/);
  assert.match(
    authenticatedApp,
    /const \[isApiTokenProviderReady, setIsApiTokenProviderReady\] = useState\(false\)/,
    "authenticated routes must wait until their API token provider has been installed",
  );
  assert.match(
    authenticatedApp,
    /if \(!isApiTokenProviderReady\)[\s\S]*?<AuthScreen/,
    "workspace data must not request protected resources before a bearer token can be attached",
  );
});

test("explicit dev preview mode can render the product without Auth0 config", async () => {
  const app = await source("src/App.tsx");
  const authenticatedApp = await source("src/auth/AuthenticatedApp.tsx");
  const config = await source("src/auth/authConfig.ts");
  const envTypes = await source("src/vite-env.d.ts");

  assert.match(config, /VITE_DEV_AUTH_BYPASS/);
  assert.match(config, /devAuthBypassEnabled/);
  assert.match(envTypes, /VITE_DEV_AUTH_BYPASS/);
  assert.match(app, /devAuthBypassEnabled/);
  assert.match(authenticatedApp, /<Outlet \/>/);
});
