import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const providerUrl = new URL(
  "../src/agent/AgentRuntimeProvider.tsx",
  import.meta.url,
);
const mobileSmokeUrl = new URL("mobile-overflow-smoke.mjs", import.meta.url);
const nginxConfigUrl = new URL("../nginx.conf", import.meta.url);
const appLayoutUrl = new URL("../src/app/layout.tsx", import.meta.url);
const appShellLayoutCssUrl = new URL(
  "../src/app-shell-layout.css",
  import.meta.url,
);
const appStateUrl = new URL("../src/app/state.tsx", import.meta.url);
const authenticatedAppUrl = new URL(
  "../src/auth/AuthenticatedApp.tsx",
  import.meta.url,
);
const sessionExpiredScreenUrl = new URL(
  "../src/components/SessionExpiredScreen/SessionExpiredScreen.tsx",
  import.meta.url,
);

test("the availability probe reaches the CopilotKit base path without a redirect", async () => {
  // These URLs are fixed repository-local paths, not user-controlled input.
  const [source, mobileSmoke, nginxConfig] = await Promise.all([
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(providerUrl, "utf8"),
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(mobileSmokeUrl, "utf8"),
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(nginxConfigUrl, "utf8"),
  ]);

  assert.match(source, /fetch\(agentRuntimeUrl,\s*\{/);
  assert.match(source, /method:\s*"POST"/);
  assert.match(source, /"content-type":\s*"application\/json"/);
  assert.match(source, /body:\s*JSON\.stringify\(\{ method:\s*"info" \}\)/);
  assert.doesNotMatch(source, /`\$\{agentRuntimeUrl\}\/info`/);
  assert.match(mobileSmoke, /path === "\/api\/copilotkit"/);
  assert.doesNotMatch(mobileSmoke, /path === "\/api\/copilotkit\/info"/);
  assert.match(
    nginxConfig,
    /location = \/api\/copilotkit \{\s*proxy_pass http:\/\/user-facing-agent-runtime:8787\/api\/copilotkit;/,
  );
});

test("the app shell uses the full-width grid when the agent runtime is unavailable", async () => {
  // This is a fixed repository-local source file, not user-controlled input.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const source = await readFile(appLayoutUrl, "utf8");

  assert.match(source, /useAgentRuntimeAvailable/);
  assert.match(
    source,
    /isFullWidthLayout = isAssistantPage \|\| !agentRuntimeAvailable/,
  );
  assert.match(source, /isFullWidthLayout \? "layout--full-width"/);
});

test("the full-width shell gives main both desktop grid columns", async () => {
  // This is a fixed repository-local source file, not user-controlled input.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const source = await readFile(appShellLayoutCssUrl, "utf8");

  assert.match(source, /\.layout--full-width\s*\{[\s\S]*"main main"/);
});

test("screenshot mode disables workspace polling after the deterministic initial load", async () => {
  // This is a fixed repository-local source file, not user-controlled input.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const source = await readFile(appStateUrl, "utf8");

  assert.match(
    source,
    /void refresh\(\);\s*if \(import\.meta\.env\.VITE_SCREENSHOT_MODE === "true"\) return;/,
  );
  assert.match(source, /const timer = setInterval\(/);
});

test("an expired agent session offers re-authentication instead of hiding the agent", async () => {
  const [provider, authenticatedApp, sessionExpiredScreen] = await Promise.all([
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(providerUrl, "utf8"),
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(authenticatedAppUrl, "utf8"),
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(sessionExpiredScreenUrl, "utf8"),
  ]);

  assert.match(provider, /onSessionExpired/);
  assert.match(provider, /response\.status === 401/);
  assert.match(provider, /isUnauthorizedAgentError\(error\)/);
  assert.match(authenticatedApp, /sessionExpired/);
  assert.match(authenticatedApp, /SessionExpiredScreen/);
  assert.match(sessionExpiredScreen, /FidesButton/);
  assert.match(sessionExpiredScreen, /fullWidth/);
  assert.match(sessionExpiredScreen, /agent\.sessionExpired\.title/);
  assert.match(sessionExpiredScreen, /agent\.sessionExpired\.action/);
  assert.match(authenticatedApp, /onSessionExpired=\{handleSessionExpired\}/);
});
