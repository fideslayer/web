import { describe, expect, it } from "vitest";
import { systemNextStepDetails } from "./systemNextStepDetails";

describe("systemNextStepDetails", () => {
  it("directs a System without Reports to its scoped Report catalog", () => {
    expect(
      systemNextStepDetails("report", {
        environmentsPath: "/systems/storefront/environments",
        flowsPath: "/systems/storefront/flows",
        reportsPath: "/systems/storefront/reports",
        runHistoryPath: "/systems/storefront/runs/history",
        runSetupPath: "/runs/new?system=storefront",
        runsPath: "/systems/storefront/runs",
      }),
    ).toEqual({
      actionKey: "ui.system.reportsReview",
      descriptionKey: "ui.system.nextStepReportDescription",
      labelKey: "ui.system.setupChecklistReport",
      path: "/systems/storefront/reports",
    });
  });

  it("starts the first Run with the System already selected", () => {
    expect(
      systemNextStepDetails("run", {
        environmentsPath: "/systems/storefront/environments",
        flowsPath: "/systems/storefront/flows",
        reportsPath: "/systems/storefront/reports",
        runHistoryPath: "/systems/storefront/runs/history",
        runSetupPath: "/acme/runs/new?system=storefront",
        runsPath: "/systems/storefront/runs",
      }),
    ).toEqual({
      actionKey: "ui.system.runHistoryStartRun",
      descriptionKey: "ui.system.nextStepRunDescription",
      labelKey: "ui.system.setupChecklistRun",
      path: "/acme/runs/new?system=storefront",
    });
  });
});
