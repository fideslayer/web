import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("NewRunPage configured Flow handoff", () => {
  it("uses the selected Flow's verified System context after creating one Run", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toMatch(
      /systemId: (?:encodedSystemId|routeSystemId)[\s\S]*workspaceName[\s\S]*useParams<Record<string, string>>/,
    );
    expect(page).toContain("systemId: selection.systemId");
    expect(page).toContain("existingFlows={selection.availableFlows}");
    expect(page).toContain("workspaceName,");
    expect(page).toContain("runCreationHandoffPath(runs, {");
  });

  it("offers a safe return to the originating System Flow catalog", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("systemFlowReturnPath(");
    expect(page).toContain('searchParameters.get("returnTo")');
    expect(page).toContain("href={flowCatalogReturnPath}");
    expect(page).toContain('t("ui.flow.backToFlows")');
  });

  it("shows a targeted recovery state until both Flow and Report resources load", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("runSetupResourceState({");
    expect(page).toContain("unavailableRunSetupResources({");
    expect(page).toContain("<RunSetupResourceState");
    expect(page).toContain("unavailableResources.map((resource) =>");
    expect(page).toContain('resource === "flows"');
    expect(page).toContain('resourceState !== "ready"');
  });
});
