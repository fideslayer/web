import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const providerUrl = new URL(
  "../src/agent/AgentRuntimeProvider.tsx",
  import.meta.url,
);
const mobileSmokeUrl = new URL("mobile-overflow-smoke.mjs", import.meta.url);

test("the availability probe uses the CopilotKit single-route contract", async () => {
  // These URLs are fixed repository-local paths, not user-controlled input.
  const [source, mobileSmoke] = await Promise.all([
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(providerUrl, "utf8"),
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    readFile(mobileSmokeUrl, "utf8"),
  ]);

  assert.match(source, /fetch\(agentRuntimeUrl,\s*\{/);
  assert.match(source, /method:\s*"POST"/);
  assert.match(source, /"content-type":\s*"application\/json"/);
  assert.match(source, /body:\s*JSON\.stringify\(\{ method:\s*"info" \}\)/);
  assert.doesNotMatch(source, /`\$\{agentRuntimeUrl\}\/info`/);
  assert.match(mobileSmoke, /path === "\/api\/copilotkit"/);
  assert.doesNotMatch(mobileSmoke, /path === "\/api\/copilotkit\/info"/);
});