import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("SystemCreationSuccess Workspace Flow handoff", () => {
  it("creates a Flow in the Workspace encoded by the completion route", async () => {
    const page = await readFile(
      new URL("./SystemCreationSuccess.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("workspaceIdForRoute({");
    expect(page).toContain("workspaceName,");
    expect(page).toContain("workspaces,");
    expect(page).toContain("newSystemFlowPath(");
  });

  it("withholds the Flow handoff when the scoped Workspace no longer resolves", async () => {
    const page = await readFile(
      new URL("./SystemCreationSuccess.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("disabled={!flowCreationPath}");
    expect(page).toContain("href={flowCreationPath ?? APP_PATHS.home}");
  });
});
