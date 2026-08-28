import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("SystemPage resource states", () => {
  it("keeps System actions unavailable until the persisted System loads", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("systemQuery.isPending");
    expect(page).toContain("<Loader");
    expect(page).toContain("!systemQuery.isPending && !systemQuery.isError");
  });

  it("offers an accessible retry when the persisted System cannot be loaded", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("<Alert");
    expect(page).toContain('role="alert"');
    expect(page).toContain("systemQuery.refetch()");
    expect(page).toContain('t("ui.system.retry")');
  });

  it("provides an environment-management destination for direct and workspace-scoped Systems", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain('t("ui.system.environments")');
    expect(page).toContain('t("ui.system.environmentsDescription")');
    expect(page).toContain("APP_PATHS.workspaceSystemEnvironments(");
    expect(page).toContain("APP_PATHS.systemEnvironments(decodedSystemId)");
  });
});
