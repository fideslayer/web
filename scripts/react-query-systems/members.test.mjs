import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "..", "src", path), "utf8");

test("System member access uses keyed TanStack queries and mutations", () => {
  const hooks = source("app/queries/access/systemMembers.ts");
  const manager = source(
    "components/SettingsPage/system-members/SystemMembersManager.tsx",
  );

  assert.match(hooks, /useQuery\(/, "members should load through a query");
  assert.match(hooks, /useMutation\(/, "member writes should use mutations");
  assert.match(
    hooks,
    /invalidateQueries\(\{\s*queryKey: systemMemberQueryKey\(systemId\),?\s*\}\)/,
    "member writes must invalidate the scoped membership cache",
  );
  assert.match(manager, /useSystemMembersQuery\(systemId\)/);
  assert.doesNotMatch(manager, /useEffect\(/);
  assert.doesNotMatch(
    manager,
    /api\.(listSystemMembers|upsertSystemMember|removeSystemMember)/,
  );
});
