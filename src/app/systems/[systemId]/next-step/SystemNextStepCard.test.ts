import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("SystemNextStepCard", () => {
  it("keeps the recommendation visible and retryable when its data is unavailable", async () => {
    const card = await readFile(
      new URL("./SystemNextStepCard.tsx", import.meta.url),
      "utf8",
    );
    const resourceState = await readFile(
      new URL(
        "../next-step-resource/SystemNextStepResourceState.tsx",
        import.meta.url,
      ),
      "utf8",
    );

    expect(card).toContain("<SystemNextStepResourceState");
    expect(card).toContain("unavailableResources.map((resource) =>");
    expect(card).toContain('resource === "environments"');
    expect(card).toContain('resource === "flows"');
    expect(card).toContain('resource === "reports"');
    expect(resourceState).toContain('role="alert"');
    expect(resourceState).toContain('t("ui.system.nextStepUnavailable")');
    expect(resourceState).toContain(
      't("ui.system.nextStepUnavailableDescription")',
    );
    expect(resourceState).toContain("nextStepEnvironmentsUnavailable");
    expect(resourceState).toContain("nextStepFlowsUnavailable");
    expect(resourceState).toContain("nextStepReportsUnavailable");
    expect(resourceState).toContain("nextStepRunsUnavailable");
  });

  it("links an accessible setup checklist to every prerequisite", async () => {
    const card = await readFile(
      new URL("./SystemNextStepCard.tsx", import.meta.url),
      "utf8",
    );
    const checklist = await readFile(
      new URL("../SystemSetupChecklistView.tsx", import.meta.url),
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
