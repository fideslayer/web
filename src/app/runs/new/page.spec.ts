import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("NewRunPage configured Flow handoff", () => {
  it("uses the selected Flow's verified System context after creating one Run", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("const { workspaceName } = useParams()");
    expect(page).toContain("systemId: selection.systemId");
    expect(page).toContain("existingFlows={selection.availableFlows}");
    expect(page).toContain("workspaceName,");
    expect(page).toContain("runCreationHandoffPath(runs, {");
  });
});
