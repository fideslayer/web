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
  assert.match(config, /throw new Error\(`Missing required Auth0 env vars:/);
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
  const shell = await source("src/auth/AuthenticatedAppShell.tsx");

  assert.match(app, /AuthenticatedAppShell/);
  assert.match(shell, /Auth0Provider/);
  assert.match(shell, /loginWithRedirect/);
  assert.match(shell, /isAuthenticated/);
  assert.match(shell, /setAccessTokenProvider/);
});
