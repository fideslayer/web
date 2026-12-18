import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const appShell = readFileSync(
  new URL("../../src/app/AppShell.tsx", import.meta.url),
  "utf8",
);

const assistantPage = readFileSync(
  new URL(
    "../../src/components/UserFacingAgent/AgentAssistantPage.tsx",
    import.meta.url,
  ),
  "utf8",
);

test("opens the assistant through a document navigation", () => {
  assert.match(
    appShell,
    /globalThis\.location\.assign\(APP_PATHS\.assistant\)/,
  );
});

test("renders recovery instead of a blank assistant when its runtime is unavailable", () => {
  assert.match(assistantPage, /if \(!agentRuntimeAvailable\) \{/);
  assert.match(assistantPage, /<AgentRuntimeUnavailable/);
  assert.match(assistantPage, /agentReconnectRequested\(\)/);
});
