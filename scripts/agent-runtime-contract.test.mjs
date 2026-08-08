import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const providerUrl = new URL(
  "../src/agent/AgentRuntimeProvider.tsx",
  import.meta.url,
);

test("the availability probe uses the CopilotKit single-route contract", async () => {
  // The URL is a fixed repository-local path, not user-controlled input.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const source = await readFile(providerUrl, "utf8");

  assert.match(source, /fetch\(agentRuntimeUrl,\s*\{/);
  assert.match(source, /method:\s*"POST"/);
  assert.match(source, /"content-type":\s*"application\/json"/);
  assert.match(source, /body:\s*JSON\.stringify\(\{ method:\s*"info" \}\)/);
  assert.doesNotMatch(source, /`\$\{agentRuntimeUrl\}\/info`/);
});