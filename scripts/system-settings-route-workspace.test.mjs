import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;

function read(path) {
  return readFileSync(`${root}${path}`, "utf8");
}

test("System Settings creates Flows in the workspace named by its route", () => {
  const page = read("src/app/systems/[systemId]/settings/page.tsx");

  assert.match(
    page,
    /const \{ selectedWorkspaceId, workspaces \} = useWorkspaceContext\(\)/,
  );
  assert.match(
    page,
    /systemId: encodedSystemId,[\s\S]*workspaceName,[\s\S]*workspaceId: routeWorkspaceId,[\s\S]*useParams<Record<string, string>>/,
  );
  assert.match(
    page,
    /const workspaceId =\s*routeWorkspaceId \?\?\s*workspaceIdForRoute\(\{[\s\S]*workspaceName,[\s\S]*workspaces,/,
  );
  assert.match(
    page,
    /workspaceId\s*\? APP_PATHS\.newSystemFlow\(workspaceId, systemId\)/,
  );
  assert.doesNotMatch(page, /newSystemFlow\(selectedWorkspaceId, systemId\)/);
});
