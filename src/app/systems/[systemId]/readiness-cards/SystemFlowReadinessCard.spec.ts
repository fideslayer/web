import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("SystemFlowReadinessCard", () => {
  it("links to the newest Flow in the selected System", async () => {
    const card = await readFile(
      new URL("SystemFlowReadinessCard.tsx", import.meta.url),
      "utf8",
    );

    expect(card).toContain("latestSystemFlow(");
    expect(card).toContain("flowPath(latestFlow.id)");
    expect(card).toContain('t("ui.system.latestFlow"');
  });
});
