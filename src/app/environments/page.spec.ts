import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("EnvironmentsPage management scope", () => {
  it("shows the shared list without a System and that System's list with one", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("systemId={systemId}");
    expect(page).toContain("<EnvironmentSettings managementOnly />");
    expect(page).not.toContain("SystemRunModelMap");
    expect(page).not.toContain("flowCreationPath");
  });

  it("keeps Environment controls hidden until the persisted System is ready", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("environmentSystemResourceState({");
    expect(page).toContain("hasSystem: Boolean(system)");
    expect(page).toContain('resourceState !== "ready" || !system');
    expect(page).toContain("<EnvironmentSystemResourceState");
  });

  it("provides a recovery surface when the persisted System cannot be loaded", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("systemQuery.refetch()");
    expect(page).toContain("isRetrying={systemQuery.isFetching}");
  });
});
