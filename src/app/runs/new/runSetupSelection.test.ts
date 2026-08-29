import { describe, expect, it } from "vitest";
import { runSetupSelectionFromSearchParameters } from "./runSetupSelection";

const flows = [
  { id: "flow-checkout", report_ids: ["report-security", "report-stale"] },
  { id: "flow-billing", report_ids: [] },
];
const reports = [{ id: "report-security" }, { id: "report-performance" }];

describe("runSetupSelectionFromSearchParameters", () => {
  it("preselects the requested Flow and its available Reports", () => {
    expect(
      runSetupSelectionFromSearchParameters(
        new URLSearchParams("flow=flow-checkout"),
        flows,
        reports,
      ),
    ).toEqual({
      flowIds: ["flow-checkout"],
      reportIds: ["report-security"],
    });
  });

  it("keeps one valid requested Report alongside a selected Flow", () => {
    expect(
      runSetupSelectionFromSearchParameters(
        new URLSearchParams("flow=flow-checkout&report=report-performance"),
        flows,
        reports,
      ),
    ).toEqual({
      flowIds: ["flow-checkout"],
      reportIds: ["report-performance", "report-security"],
    });
  });

  it("ignores stale URL selections", () => {
    expect(
      runSetupSelectionFromSearchParameters(
        new URLSearchParams("flow=missing&report=missing"),
        flows,
        reports,
      ),
    ).toEqual({ flowIds: [], reportIds: [] });
  });
});
