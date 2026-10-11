import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("SystemPage resource states", () => {
  it("keeps System actions unavailable until the persisted System loads", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");

    expect(page).toContain("systemOverviewResourceState");
    expect(page).toContain("<SystemOverviewResourceState");
    expect(page).toContain('resourceState !== "ready" || !system');
  });

  it("summarizes Flow readiness with recoverable loading, failure, and empty states", async () => {
    const page = await readFile(new URL("page.tsx", import.meta.url), "utf8");
    const readinessCard = await readFile(
      new URL("SystemFlowReadinessCard.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("<SystemFlowReadinessCard");
    expect(readinessCard).toContain("useFlowsQuery");
    expect(readinessCard).toContain("flow.system_id === systemId");
    expect(readinessCard).toContain("flowsQuery.isPending");
    expect(readinessCard).toContain("flowsQuery.isError");
    expect(readinessCard).toContain("flowsQuery.refetch()");
    expect(readinessCard).toContain('t("ui.system.flowsReadinessNone")');
    expect(readinessCard).toContain('t("ui.system.flowsReadinessCount"');
  });

  it("summarizes configured environments with recoverable readiness states", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");
    const readinessCard = await readFile(
      new URL("SystemEnvironmentReadinessCard.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("<SystemEnvironmentReadinessCard");
    expect(page).toContain("systemDashboardPaths");
    expect(readinessCard).toContain("useEnvironmentPromptsQuery");
    expect(readinessCard).toContain("environment.systemId === systemId");
    expect(readinessCard).toContain("environment.name.trim()");
    expect(readinessCard).toContain("environment.prompt.trim()");
    expect(readinessCard).toContain("environmentsQuery.refetch()");
    expect(readinessCard).toContain('t("ui.system.environmentsReadinessNone")');
    expect(readinessCard).toContain('t("ui.system.environmentsReadinessCount"');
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

  it("guides the System owner to the next unmet validation prerequisite", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");
    const nextStepCard = await readFile(
      new URL("./SystemNextStepCard.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("<SystemNextStepCard");
    expect(page).toContain("runHistoryPath={runHistoryPath}");
    expect(nextStepCard).toContain("useEnvironmentPromptsQuery");
    expect(nextStepCard).toContain("useFlowsQuery");
    expect(nextStepCard).toContain("useSystemReportsQuery(systemId)");
    expect(nextStepCard).toContain("useRunsQuery");
    expect(nextStepCard).toContain(
      "reportCount: reportsQuery.data?.length ?? 0",
    );
    expect(nextStepCard).toContain("systemNextStepDetails(");
  });

  it("shows the current System's recorded Run history with recoverable states", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");
    const historyCard = await readFile(
      new URL("./SystemRunHistoryCard.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("<SystemRunHistoryCard");
    expect(historyCard).toContain("useFlowsQuery");
    expect(historyCard).toContain("useRunsQuery");
    expect(historyCard).toContain("systemRunHistoryCount(");
    expect(historyCard).toContain(
      "Promise.all([flowsQuery.refetch(), runsQuery.refetch()])",
    );
    expect(historyCard).toContain('t("ui.system.runHistoryReadinessCount"');
  });

  it("summarizes persisted Run activity on the System overview", async () => {
    const page = await readFile(new URL("./page.tsx", import.meta.url), "utf8");
    const readinessCard = await readFile(
      new URL("./SystemRunReadinessCard.tsx", import.meta.url),
      "utf8",
    );

    expect(page).toContain("<SystemRunReadinessCard");
    expect(readinessCard).toContain("useFlowsQuery");
    expect(readinessCard).toContain("useRunsQuery");
    expect(readinessCard).toContain("flow.system_id === systemId");
    expect(readinessCard).toContain("flowIds.has(run.flow_id)");
    expect(readinessCard).toContain(
      "Promise.all([flowsQuery.refetch(), runsQuery.refetch()])",
    );
    expect(readinessCard).toContain('t("ui.system.runsReadinessNone")');
    expect(readinessCard).toContain('t("ui.system.runsReadinessCount"');
  });
});
