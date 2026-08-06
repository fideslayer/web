import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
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
  assert.match(config, /auth0Config: Auth0RuntimeConfig \| null/);
  assert.match(config, /VITE_DEV_AUTH_BYPASS/);
});

test("API client obtains bearer tokens from the Auth0 token provider", async () => {
  const api = await source("src/api.ts");

  assert.match(api, /setAccessTokenProvider/);
  assert.match(api, /accessTokenProvider\?\.\(\)/);
  assert.doesNotMatch(api, /localStorage\.getItem\(["']fideslayer\.auth\.jwt["']\)/);
});

test("system member management uses the global Auth0 session", async () => {
  const manager = await source("src/components/SettingsPage/SystemMembersManager.tsx");

  assert.doesNotMatch(manager, /authToken/);
  assert.doesNotMatch(manager, /localStorage\.getItem\(["']fideslayer\.authToken["']\)/);
});

test("app shell gates product routes behind Auth0 login", async () => {
  const app = await source("src/App.tsx");
  const authScreen = await source("src/auth/AuthScreen.tsx");
  const passwordless = await source("src/auth/PasswordlessSignIn.tsx");

  assert.match(app, /PasswordlessSignIn/);
  assert.match(app, /skipRedirectCallback/);
  assert.match(app, /isAuthenticated/);
  assert.match(app, /setAccessTokenProvider/);
  assert.match(passwordless, /passwordlessStart/);
  assert.match(passwordless, /passwordlessLogin/);
  assert.match(passwordless, /parseHash/);
  assert.match(passwordless, /savePasswordlessSession/);
  assert.match(authScreen, /useTranslation/);
});

test("passwordless session survives reloads only while its token is valid", async () => {
  const app = await source("src/App.tsx");
  const session = await source("src/auth/passwordlessSession.ts");

  assert.match(app, /readPasswordlessSession\(\)/);
  assert.match(app, /clearPasswordlessSession\(\)/);
  assert.match(session, /sessionStorage/);
  assert.match(session, /expiresAt <= Date\.now\(\)/);
  assert.match(session, /clearPasswordlessSession\(\)/);
});

test("explicit dev preview mode can render the product without Auth0 config", async () => {
  const app = await source("src/App.tsx");
  const config = await source("src/auth/authConfig.ts");
  const envTypes = await source("src/vite-env.d.ts");

  assert.match(config, /VITE_DEV_AUTH_BYPASS/);
  assert.match(config, /devAuthBypassEnabled/);
  assert.match(envTypes, /VITE_DEV_AUTH_BYPASS/);
  assert.match(app, /devAuthBypassEnabled/);
  assert.match(app, /<RouterProvider router=\{router\}/);
});

test("explicit dev preview mode can render the product without Auth0 config", async () => {
  const app = await source("src/App.tsx");
  const config = await source("src/auth/authConfig.ts");
  const envTypes = await source("src/vite-env.d.ts");

  assert.match(config, /VITE_DEV_AUTH_BYPASS/);
  assert.match(config, /devAuthBypassEnabled/);
  assert.match(envTypes, /VITE_DEV_AUTH_BYPASS/);
  assert.match(app, /devAuthBypassEnabled/);
  assert.match(app, /<RouterProvider router=\{router\}/);
});
