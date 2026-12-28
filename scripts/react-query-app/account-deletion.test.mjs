import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "..", "src", path), "utf8");

test("account deletion uses a TanStack Query mutation before ending the Auth0 session", () => {
  const mutation = source("app/queries/access/account.ts");
  const authenticatedApp = source("auth/route-guards/AuthenticatedRoute.tsx");

  assert.match(mutation, /useMutation\(/);
  assert.match(mutation, /api\.deleteAccount/);
  assert.match(authenticatedApp, /useDeleteAccountMutation\(\)/);
  assert.doesNotMatch(authenticatedApp, /await api\.deleteAccount\(\)/);
  assert.match(authenticatedApp, /await deleteAccount\.mutateAsync\(\)/);
});
