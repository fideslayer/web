import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "vitest";
import { readUserFacingAgentEnabled } from "../agent-runtime-flag/agent-runtime-flag.mjs";

const providerUrl = new URL(
  "../../src/agent/AgentRuntimeProvider.tsx",
  import.meta.url,
);
const clientUrl = new URL(
  "../../src/agent/runtime-client/agentRuntimeClient.ts",
  import.meta.url,
);
const copilotRuntimeUrl = new URL(
  "../../src/agent/CopilotRuntime.tsx",
  import.meta.url,
);
const agentRuntimeUrl = new URL(
  "../../src/agent/agentRuntime.ts",
  import.meta.url,
);
const mobileSmokeUrl = new URL(
  "../browser-regression/mobile-overflow-smoke.mjs",
  import.meta.url,
);
const nextConfigUrl = new URL("../../next.config.mjs", import.meta.url);
const sidebarUrl = new URL(
  "../../src/agent/sidebar/resizable-agent-sidebar.tsx",
  import.meta.url,
);
const appLayoutUrl = new URL("../../src/app/AppShell.tsx", import.meta.url);
const appShellLayoutCssUrl = new URL(
  "../../src/unimported-styles/app-shell-layout.css",
  import.meta.url,
);
const appStateUrl = new URL("../../src/app/state.tsx", import.meta.url);
const appUrl = new URL("../../src/next/ApplicationLayout.tsx", import.meta.url);
const authenticatedAppUrl = new URL(
  "../../src/auth/route-guards/AuthenticatedRoute.tsx",
  import.meta.url,
);
const authenticatedSessionProvidersUrl = new URL(
  "../../src/auth/route-guards/AuthenticatedSessionProviders.tsx",
  import.meta.url,
);
const authSessionResetUrl = new URL(
  "../../src/auth/use-auth-session-reset.ts",
  import.meta.url,
);

test("the availability probe reaches the CopilotKit base path without a redirect", async () => {
  // These URLs are fixed repository-local paths, not user-controlled input.
  const [client, mobileSmoke, nextConfig] = await Promise.all([
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(clientUrl, "utf8"),
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(mobileSmokeUrl, "utf8"),
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(nextConfigUrl, "utf8"),
  ]);

  assert.match(client, /fetchImpl\(runtimeUrl,\s*\{/);
  assert.match(client, /method:\s*"POST"/);
  assert.match(client, /"content-type":\s*"application\/json"/);
  assert.match(client, /body:\s*JSON\.stringify\(\{ method:\s*"info" \}\)/);
  assert.doesNotMatch(client, /`\$\{runtimeUrl\}\/info`/);
  assert.match(mobileSmoke, /path === "\/api\/copilotkit"/);
  assert.doesNotMatch(mobileSmoke, /path === "\/api\/copilotkit\/info"/);
  assert.match(nextConfig, /source: "\/api\/copilotkit\/:path\*"/);
  assert.match(nextConfig, /user-facing-agent-runtime:8787/);
  assert.match(nextConfig, /userFacingAgentEnabled\s*\?\s*\[/);
});

test("the browser forwards the MCP bearer token to runtime discovery and execution", async () => {
  // This is a fixed repository-local source file, not user-controlled input.
  const [source, client, copilotRuntime] = await Promise.all([
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(providerUrl, "utf8"),
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(clientUrl, "utf8"),
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(copilotRuntimeUrl, "utf8"),
  ]);

  assert.ok(client.includes("Authorization:"));
  assert.ok(source.includes("available && !screenshotMode && token"));
  assert.ok(copilotRuntime.includes("headers={agentRuntimeHeaders(token)}"));
});

test("the sidebar stays hidden in screenshot mode while the agent is disabled", async () => {
  // This is a fixed repository-local source file, not user-controlled input.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const source = await readFile(sidebarUrl, "utf8");

  assert.match(
    source,
    /if \(!userFacingAgentEnabled \|\| \(!agentRuntimeAvailable && !screenshotMode\)\)/,
  );
});

test("the app shell uses the full-width grid when the agent runtime is unavailable", async () => {
  // This is a fixed repository-local source file, not user-controlled input.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const source = await readFile(appLayoutUrl, "utf8");

  assert.match(source, /useAppSelector\(selectAgentRuntimeAvailable\)/);
  assert.match(source, /routeOwnsAgent \|\| !agentRuntimeAvailable/);
  assert.match(source, /isFullWidthLayout \? "layout--full-width"/);
});

test("the full-width shell gives main both desktop grid columns", async () => {
  // This is a fixed repository-local source file, not user-controlled input.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const source = await readFile(appShellLayoutCssUrl, "utf8");

  assert.match(source, /\.layout--full-width\s*\{[\s\S]*"main main"/);
});

test("legacy app state leaves polling to route-scoped query hooks", async () => {
  // This is a fixed repository-local source file, not user-controlled input.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const source = await readFile(appStateUrl, "utf8");

  assert.doesNotMatch(source, /setInterval\(/);
  assert.doesNotMatch(source, /\brefresh\b/);
});

test("an agent runtime 401 does not expire the authenticated product session", async () => {
  const [provider, app, authenticatedApp] = await Promise.all([
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(providerUrl, "utf8"),
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(appUrl, "utf8"),
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(authenticatedAppUrl, "utf8"),
  ]);

  assert.doesNotMatch(provider, /onSessionExpired/);
  assert.doesNotMatch(provider, /response\.status === 401/);
  assert.doesNotMatch(provider, /isUnauthorizedAgentError\(error\)/);
  assert.match(
    provider,
    /if \(!token\) \{\s*dispatch\(agentDisconnected\(\)\);/,
  );
  assert.match(
    provider,
    /onError=\{\(\) => \{\s*dispatch\(agentRuntimeUnavailable\(\)\);/,
  );
  assert.doesNotMatch(app, /onSessionExpired=/);
  assert.doesNotMatch(authenticatedApp, /sessionExpired/);
  assert.doesNotMatch(authenticatedApp, /SessionExpiredScreen/);
  assert.doesNotMatch(authenticatedApp, /onSessionExpired=/);
  assert.doesNotMatch(authenticatedApp, /if \(tokenError\)/);
  assert.doesNotMatch(authenticatedApp, /if \(!agentToken\)/);
});

test("a failed agent token request remains visible and offers reconnection", async () => {
  const [
    provider,
    authenticatedRoute,
    authenticatedSessionProviders,
    authSessionReset,
  ] = await Promise.all([
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(providerUrl, "utf8"),
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(authenticatedAppUrl, "utf8"),
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(authenticatedSessionProvidersUrl, "utf8"),
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(authSessionResetUrl, "utf8"),
  ]);
  const authenticatedApp = `${authenticatedRoute}\n${authenticatedSessionProviders}`;

  assert.match(authenticatedApp, /error: agentTokenError/);
  assert.match(authenticatedApp, /tokenError=\{agentTokenError\}/);
  assert.match(authenticatedApp, /reconnectRequestId/);
  assert.match(authSessionReset, /clearAuth0TokenFailureSuppression\(\)/);
  assert.match(provider, /tokenError: Error \| null/);
  assert.match(provider, /agentTokenAcquisitionFailed/);
});

test("the provider probes again on a timer while the runtime is unavailable", async () => {
  // This is a fixed repository-local source file, not user-controlled input.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const source = await readFile(providerUrl, "utf8");

  assert.match(source, /status !== "unavailable"/);
  assert.match(source, /globalThis\.setInterval\(/);
  assert.match(source, /setProbeTick\(/);
  assert.doesNotMatch(source, /agentReconnectRequested/);
  assert.match(source, /globalThis\.clearInterval\(timer\)/);
});

test("the agent flag helper reads the declaration in agentRuntime.ts", async () => {
  // This is a fixed repository-local source file, not user-controlled input.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const source = await readFile(agentRuntimeUrl, "utf8");

  assert.match(
    source,
    /export const userFacingAgentEnabled\s*(?::\s*boolean\s*)?=\s*(true|false)\b/,
  );
  const declared = source.match(
    /export const userFacingAgentEnabled\s*(?::\s*boolean\s*)?=\s*(true|false)\b/,
  );
  assert.equal(readUserFacingAgentEnabled(), declared[1] === "true");
});

test("the agent flag helper fails loudly when the declaration is renamed or reformatted", async () => {
  const dir = await mkdtemp(join(tmpdir(), "agent-flag-"));
  try {
    const cases = [
      ["export const userFacingAgentEnabled: boolean = true;", true],
      ["export const userFacingAgentEnabled = true", true],
      ["export const userFacingAgentEnabled=false;", false],
      ["const userFacingAgentEnabled = true;", null],
      ["export const agentFlag = true;", null],
    ];
    for (const [index, [text, expected]] of cases.entries()) {
      const file = join(dir, `flag-${index}.ts`);
      await writeFile(file, `${text}\n`);
      const url = pathToFileURL(file);
      if (expected === null) {
        assert.throws(() => readUserFacingAgentEnabled(url), {
          code: "AGENT_FLAG_DECLARATION_NOT_FOUND",
          message: /declaration not found/,
        });
      } else {
        assert.equal(readUserFacingAgentEnabled(url), expected);
      }
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
