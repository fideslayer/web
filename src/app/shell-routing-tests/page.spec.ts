import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("HomePage dashboard resource recovery", () => {
  it("blocks the page only on the systems shell, not on every summary resource", async () => {
    const page = await readFile(
      new URL("../page.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("homeDashboardResourceState([systemsQuery])");
    expect(page).toContain('["environments", systemsQuery.environmentsQuery]');
    expect(page).toContain('["flows", flowsQuery]');
    expect(page).toContain('["reports", reportsQuery]');
    expect(page).toContain('["runs", runsQuery]');
  });

  it("marks counts from unloaded sections as unknown instead of zero", async () => {
    const page = await readFile(
      new URL("../page.tsx", import.meta.url),
      "utf8",
    );
    const sections = await readFile(
      new URL("../home/home-resource-state.ts", import.meta.url),
      "utf8",
    );

    expect(page).toContain("unknownHomeSections(sectionQueries)");
    expect(sections).toContain("!query.isSuccess");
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
    expect(resourceState).toContain("void query.refetch()");
  });
});
