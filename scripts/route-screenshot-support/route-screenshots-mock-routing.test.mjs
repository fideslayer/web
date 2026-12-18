import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;
const source = readFileSync(
  join(root, "scripts/route-screenshots.mjs"),
  "utf8",
);

test("the Next production build receives the mock API/agent-runtime origins", () => {
  // next.config.mjs rewrites() reads API_ORIGIN/AGENT_RUNTIME_ORIGIN when the
  // config is evaluated at build time, not when the standalone server starts.
  // Supplying them only to the server spawn bakes the next.config.mjs
  // fallback hosts into the build instead of routing to the mocks.
  const buildEnvBlock = source.slice(
    source.indexOf("const buildEnv ="),
    source.indexOf("const build = skipBuild"),
  );

  assert.match(
    buildEnvBlock,
    /AGENT_RUNTIME_ORIGIN: `http:\/\/127\.0\.0\.1:\$\{runtimePort\}`/,
  );
  assert.match(
    buildEnvBlock,
    /API_ORIGIN: `http:\/\/127\.0\.0\.1:\$\{apiPort\}`/,
  );
  assert.match(
    source,
    /spawnSync\("pnpm", \["build:next"\], \{\s*cwd: webRoot,\s*env: buildEnv,/,
    "the production build must run with buildEnv, not a narrower env",
  );
});

test("the browser intercepts every /api request instead of trusting the build-time proxy", () => {
  // A stale --skip-build reuses a previous build whose rewrites() destinations
  // were baked in for that run's (now-gone) mock server ports. Interception
  // is the only routing guarantee that still holds for a --skip-build rerun.
  assert.match(
    source,
    /await page\.route\("\*\*\/api\/\*\*", async \(route\) => \{/,
  );
  assert.match(
    source,
    /const targetPort = url\.pathname\.startsWith\("\/api\/copilotkit"\)\s*\?\s*runtime\.port\s*:\s*api\.port;/,
    "copilotkit calls must reach the agent-runtime mock, other /api calls the API mock",
  );
  assert.match(source, /await fetchFixtureRoute\(route, targetPort\)/);
  const fixtureSource = readFileSync(
    join(root, "scripts/route-screenshot-support/route-fixture-fetch.mjs"),
    "utf8",
  );
  assert.match(
    fixtureSource,
    /url: `http:\/\/127\.0\.0\.1:\$\{port\}\$\{url\.pathname\}\$\{url\.search\}`/,
  );
});
