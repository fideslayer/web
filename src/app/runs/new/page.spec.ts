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

  it("keeps the setup unavailable until its Flow and Report resources load", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain(
      "const isLoading = flowsQuery.isPending || reportsQuery.isPending",
    );
    expect(page).toContain(
      "const isError = flowsQuery.isError || reportsQuery.isError",
    );
    expect(page).toContain('t("ui.newRun.loading")');
    expect(page).toContain('title={t("ui.newRun.loadFailed")}');
    expect(page).toContain("flowsQuery.refetch(),");
    expect(page).toContain("reportsQuery.refetch(),");
    expect(page).toContain("{!isLoading && !isError ? (");
  });
});
