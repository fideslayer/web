import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const appRoot = fileURLToPath(new URL("..", import.meta.url));

async function source(path) {
  return readFile(new URL(path, `file://${appRoot}/`), "utf8");
}

test("client environment variables are validated through a central Zod schema", async () => {
  const [
    packageJson,
    env,
    schema,
    authConfig,
    observability,
    agentRuntime,
    agentPage,
  ] = await Promise.all([
    source("package.json"),
    source("src/env.ts"),
    source("src/env.schema.ts"),
    source("src/auth/authConfig.ts"),
    source("src/observability.ts"),
    source("src/agent/agentRuntime.ts"),
    source("src/components/UserFacingAgent/AgentAssistantPage.tsx"),
  ]);

  assert.match(packageJson, /"test":\s*"node --test scripts\/\*\.test\.mjs"/);
  assert.match(
    packageJson,
    /"test:env":\s*"VITE_DEV_AUTH_BYPASS=true vitest run src\/env\.schema\.spec\.ts"/,
  );
  assert.match(
    packageJson,
    /"test:run":\s*"VITE_DEV_AUTH_BYPASS=true vitest run --dir src"/,
  );
  assert.match(packageJson, /"zod"/);
  assert.match(schema, /import\s+\{\s*z\s*\}\s+from\s+["']zod["']/);
  assert.match(schema, /clientEnvSchema/);
  assert.match(schema, /VITE_AUTH0_DOMAIN/);
  assert.match(schema, /VITE_AUTH0_CLIENT_ID/);
  assert.match(schema, /VITE_AUTH0_AUDIENCE/);
  assert.match(schema, /VITE_DEV_AUTH_BYPASS/);
  assert.match(schema, /safeParse/);
  assert.match(schema, /discriminatedUnion/);
  assert.doesNotMatch(schema, /superRefine|context\.addIssue/);
  assert.match(env, /normalizeClientEnv/);
  assert.match(authConfig, /from\s+["']\.\.\/env["']/);
  assert.match(observability, /from\s+["']\.\/env["']/);
  assert.match(agentRuntime, /from\s+["']\.\.\/env["']/);
  assert.match(agentPage, /from\s+["']\.\.\/\.\.\/env["']/);
  assert.doesNotMatch(authConfig, /import\.meta\.env/);
  assert.doesNotMatch(observability, /import\.meta\.env/);
  assert.doesNotMatch(agentRuntime, /import\.meta\.env/);
  assert.doesNotMatch(agentPage, /import\.meta\.env/);
});
