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

  it("keeps System access management with the scoped Settings resource", async () => {
    const settingsPage = await readFile(
      new URL("./settings/page.tsx", import.meta.url),
      "utf8",
    );
    const accessCard = await readFile(
      new URL("./settings/SystemAccessSettingsCard.tsx", import.meta.url),
      "utf8",
    );

    const accessFeedback = await readFile(
      new URL("./settings/SystemAccessFeedback.tsx", import.meta.url),
      "utf8",
    );

    expect(settingsPage).toContain(
      "<SystemAccessSettingsCard systemId={system.id} />",
    );
    expect(accessCard).toContain("useSystemMembersQuery(systemId)");
    expect(accessCard).toContain("useUpsertSystemMemberMutation(systemId)");
    expect(accessCard).toContain("useRemoveSystemMemberMutation(systemId)");
    expect(accessCard).toContain('t("ui.system.accessTitle")');
    expect(accessFeedback).toContain('role="status"');
    expect(accessFeedback).toContain('role="alert"');
  });

  it("summarizes persisted Report availability on the System overview", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");
    const readinessCard = await readFile(
      new URL("./SystemReportReadinessCard.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("<SystemReportReadinessCard");
    expect(readinessCard).toContain("useSystemReportsQuery(systemId)");
    expect(readinessCard).toContain("reportsQuery.refetch()");
  });
});
