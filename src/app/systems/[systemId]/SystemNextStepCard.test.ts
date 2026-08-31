import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("SystemNextStepCard", () => {
  it("keeps the recommendation visible and retryable when its data is unavailable", async () => {
    const card = await readFile(
      new URL("./SystemNextStepCard.tsx", import.meta.url),
      "utf8",
    );

    expect(card).toContain('role="alert"');
    expect(card).toContain('t("ui.system.nextStepUnavailable")');
    expect(card).toContain('t("ui.system.nextStepUnavailableDescription")');
    expect(card).toContain("Promise.all([");
    expect(card).toContain("environmentsQuery.refetch()");
    expect(card).toContain("flowsQuery.refetch()");
    expect(card).toContain("reportsQuery.refetch()");
    expect(card).toContain("runsQuery.refetch()");
  });

  it("links an accessible setup checklist to every prerequisite", async () => {
    const card = await readFile(
      new URL("./SystemNextStepCard.tsx", import.meta.url),
      "utf8",
    );
    const checklist = await readFile(
      new URL("./SystemSetupChecklistView.tsx", import.meta.url),
      "utf8",
    );

    expect(card).toContain("<SystemSetupChecklistView");
    expect(checklist).toContain("systemSetupChecklist(nextStep)");
    expect(checklist).toContain('aria-label={t("ui.system.setupChecklist")}');
    expect(checklist).toContain(
      'aria-current={item.isCurrent ? "step" : undefined}',
    );
    expect(checklist).toContain('t("ui.system.setupChecklistComplete")');
  });
});
