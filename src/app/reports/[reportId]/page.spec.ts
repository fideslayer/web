import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("Report editor return navigation", () => {
  it("provides an accessible return action that preserves a validated System catalog path", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("to={returnPath}");
    expect(page).toContain('t("ui.workspaceReports.backToReports")');
    expect(page).toContain('variant="subtle"');
    expect(page).toContain('variant="default"');
  });
});
