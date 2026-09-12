import { describe, expect, it } from "vitest";
import { runSetupSelectionFromSearchParameters } from "./runSetupSelection";

const flows = [
  {
    id: "flow-checkout",
    report_ids: ["report-security", "report-stale"],
    system_id: "system-checkout",
  },
  { id: "flow-billing", report_ids: [], system_id: "system-billing" },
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
      availableFlows: flows,
      flowIds: ["flow-checkout"],
      reportIds: ["report-security"],
      systemId: "system-checkout",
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
      availableFlows: flows,
      flowIds: ["flow-checkout"],
      reportIds: ["report-performance", "report-security"],
      systemId: "system-checkout",
    });
  });

  it("ignores stale URL selections", () => {
    expect(
      runSetupSelectionFromSearchParameters(
        new URLSearchParams("flow=missing&report=missing"),
        flows,
        reports,
      ),
    ).toEqual({
      availableFlows: flows,
      flowIds: [],
      reportIds: [],
      systemId: undefined,
    });
  });

  it("limits available Flows and the Run handoff to a valid requested System", () => {
    expect(
      runSetupSelectionFromSearchParameters(
        new URLSearchParams("system=system-billing&flow=flow-checkout"),
        flows,
        reports,
      ),
    ).toEqual({
      availableFlows: [flows[1]],
      flowIds: [],
      reportIds: [],
      systemId: "system-billing",
    });
  });

  it("does not trust a System URL parameter that has no available Flow", () => {
    expect(
      runSetupSelectionFromSearchParameters(
        new URLSearchParams("system=missing-system"),
        flows,
        reports,
      ),
    ).toEqual({
      availableFlows: [],
      flowIds: [],
      reportIds: [],
      systemId: undefined,
    });
  });

  it("scopes to the route System over a query System parameter", () => {
    expect(
      runSetupSelectionFromSearchParameters(
        new URLSearchParams("system=system-billing&flow=flow-checkout"),
        flows,
        reports,
        "system-checkout",
      ),
    ).toEqual({
      availableFlows: [flows[0]],
      flowIds: ["flow-checkout"],
      reportIds: ["report-security"],
      systemId: "system-checkout",
    });
  });
});
