import assert from "node:assert/strict";
import test from "node:test";
import { parseClientEnv } from "../src/env.schema.ts";

test("accepts an Auth0 configuration without the bypass flag", () => {
  const result = parseClientEnv({
    VITE_AUTH0_AUDIENCE: "https://api.example.com",
    VITE_AUTH0_CLIENT_ID: "client-id",
    VITE_AUTH0_DOMAIN: "example.auth0.com",
  });

  assert.equal(result.success, true);
});

test("requires Auth0 configuration when authentication bypass is disabled", () => {
  const result = parseClientEnv({ VITE_DEV_AUTH_BYPASS: "false" });

  assert.equal(result.success, false);
  if (!result.success) {
    assert.deepEqual(
      result.error.issues.map((issue) => issue.path.join(".")),
      ["VITE_AUTH0_AUDIENCE", "VITE_AUTH0_CLIENT_ID", "VITE_AUTH0_DOMAIN"],
    );
  }
});

test("accepts an empty Auth0 configuration when development authentication bypass is enabled", () => {
  const result = parseClientEnv({ VITE_DEV_AUTH_BYPASS: "true" });

  assert.equal(result.success, true);
});
