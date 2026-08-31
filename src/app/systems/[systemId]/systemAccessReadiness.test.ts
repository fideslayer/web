import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("System access readiness", () => {
  it("summarizes explicit teammate access with recoverable states", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");
    const readinessCard = await readFile(
      new URL("./SystemAccessReadinessCard.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("<SystemAccessReadinessCard");
    expect(page).toContain("settingsPath={settingsPath}");
    expect(readinessCard).toContain("useSystemMembersQuery(systemId)");
    expect(readinessCard).toContain("membersQuery.refetch()");
    expect(readinessCard).toContain('t("ui.system.accessReadinessCount"');
    expect(readinessCard).toContain('t("ui.system.accessRoleSummary"');
    expect(readinessCard).toContain(
      "systemAccessRoleSummary(membersQuery.data ?? [])",
    );
    expect(readinessCard).toContain('t("ui.system.accessEmpty")');
  });
});
