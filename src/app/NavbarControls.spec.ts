import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("NavbarControls System handoffs", () => {
  it("opens Run setup and Report creation scoped to the active System", async () => {
    const controls = await readFile(
      new URL("./NavbarControls.tsx", import.meta.url),
      "utf8",
    );

    expect(controls).toContain("runSetupPathForSystem(");
    expect(controls).toContain("systemReportCreationPathForSystem(");
    expect(controls).toContain("activeSystemId,");
  });
});
