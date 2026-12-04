import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("New System Flow cancellation", () => {
  it("returns to the same System Flow catalog used after creation", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("const returnPath = flowCreationReturnPath(");
    expect(page).toContain("href={returnPath}");
    expect(page).toContain('t("ui.flow.cancelCreation")');
    expect(page).toContain("flow.system_id ?? decodedSystemId");
    expect(page).toContain("const isNamedWorkspaceRoute = Boolean(");
    expect(page).toContain("isNamedWorkspaceRoute,");
  });
});
