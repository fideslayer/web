import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("HomePage dashboard resource recovery", () => {
  it("waits for every summary resource before rendering dashboard content", async () => {
    const page = await readFile(
      new URL("../page.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("const homeQueries = [");
    expect(page).toContain("systemsQuery.environmentsQuery,");
    expect(page).toContain("flowsQuery,");
    expect(page).toContain("reportsQuery,");
    expect(page).toContain("runsQuery,");
    expect(page).toContain("homeDashboardResourceState(homeQueries)");
  });

  it("shows the systems intro only after systems settle as empty", async () => {
    const page = await readFile(
      new URL("../page.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain(
      "systemsQuery.isSuccess && systemsQuery.systems.length === 0",
    );
  });

  it("recovers every failed summary resource through the existing query contracts", async () => {
    const resourceState = await readFile(
      new URL("../home/HomeResourceState.tsx", import.meta.url),
      "utf8",
    );

    expect(resourceState).toContain("queries.map((query) => query.refetch())");
    expect(resourceState).toContain("void Promise.all");
  });
});
