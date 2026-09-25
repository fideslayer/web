import { describe, expect, test } from "vitest";
import { readDashboard, readDashboardPresentation } from "./dashboard-state";

const clock = { id: "clock-1", type: "clock", home: "11" };
const fourActions = {
  id: "four-actions-1",
  type: "four-actions",
  home: "12",
  title: "Next step",
  actions: [
    { label: "Plan" },
    { label: "Build" },
    { label: "Review" },
    { label: "Ship" },
  ],
};
const withActions = (...labels: string[]) => ({
  ...fourActions,
  actions: labels.map((label) => ({ label })),
});
const state = (blocks: unknown[]) => ({ dashboard: { version: 1, blocks } });
const presentation = {
  version: 1,
  id: "pres-1",
  type: "systems-picker",
  workspaceId: "ws-1",
};
describe("dashboard checkpoint boundary", () => {
  test("absent layout is empty and sibling state is untouched", () => {
    expect(readDashboard({})).toEqual([]);
    const input = { ...state([clock]), writeApproval: { grants: ["keep"] } };
    const before = structuredClone(input);
    expect(readDashboard(input)).toEqual([clock]);
    expect(input).toEqual(before);
  });
  test.each([
    null,
    { dashboard: null },
    { dashboard: { version: 2, blocks: [] } },
    state([{ ...clock, type: "unknown" }]),
    state([{ ...clock, id: "" }]),
    state([{ ...clock, id: "__proto__" }]),
    state([{ ...clock, id: "constructor" }]),
    state([{ ...clock, id: "x".repeat(101) }]),
    state([{ ...clock, timeZone: "x".repeat(101) }]),
    state([{ ...clock, timeZone: "+01:00" }]),
    state([{ ...clock, id: "  " }]),
    state([{ ...clock, home: "32" }]),
    state([clock, { ...clock, home: "12" }]),
    state([clock, { ...clock, id: "clock-2" }]),
    state([{ ...clock, timeZone: "Not/A_Zone" }]),
    state([{ ...clock, unexpected: true }]),
    state([clock, withActions("Plan", "Build", "Review")]),
    state([clock, withActions("Plan", "Build", "Review", "Ship", "More")]),
    state([clock, withActions("Plan", "Plan", "Review", "Ship")]),
    state([clock, withActions("Plan", " Build", "Review", "Ship")]),
    state([clock, withActions("Plan", "", "Review", "Ship")]),
    state([clock, withActions("Plan", "x".repeat(41), "Review", "Ship")]),
    state([clock, { ...fourActions, title: "" }]),
    state([clock, { ...fourActions, title: "x".repeat(61) }]),
    state([clock, { ...fourActions, timeZone: "UTC" }]),
    state([
      clock,
      {
        ...fourActions,
        actions: [{ label: "A", prompt: "x" }, ...fourActions.actions.slice(1)],
      },
    ]),
  ])("rejects invalid snapshots atomically: %j", (input) => {
    expect(readDashboard(input)).toEqual([]);
  });
  test("accepts an agent-authored four-actions block beside other blocks", () => {
    expect(readDashboard(state([clock, fourActions]))).toEqual([
      clock,
      fourActions,
    ]);
  });
  test.each(["UTC", "America/New_York", "Asia/Jerusalem"])(
    "accepts IANA timezone %s",
    (timeZone) => {
      expect(readDashboard(state([{ ...clock, timeZone }]))).toEqual([
        { ...clock, timeZone },
      ]);
    },
  );
});

describe("dashboardPresentation checkpoint boundary", () => {
  test("absent presentation reads as null and sibling state is untouched", () => {
    expect(readDashboardPresentation({})).toBeNull();
    const input = { ...state([clock]), writeApproval: { grants: ["keep"] } };
    const before = structuredClone(input);
    expect(readDashboardPresentation(input)).toBeNull();
    expect(input).toEqual(before);
  });
  test("explicit null reads as null", () => {
    expect(
      readDashboardPresentation({ dashboardPresentation: null }),
    ).toBeNull();
  });
  test("valid presentation round-trips", () => {
    expect(
      readDashboardPresentation({ dashboardPresentation: presentation }),
    ).toEqual(presentation);
  });
  test.each([
    { ...presentation, version: 2 },
    { ...presentation, type: "unknown" },
    { ...presentation, id: "" },
    { ...presentation, workspaceId: "" },
    { ...presentation, unexpected: true },
  ])("rejects invalid presentation: %j", (invalid) => {
    expect(
      readDashboardPresentation({ dashboardPresentation: invalid }),
    ).toBeNull();
  });
  test("invalid presentation does not blank a valid dashboard", () => {
    const input = { ...state([clock]), dashboardPresentation: { bad: true } };
    expect(readDashboard(input)).toEqual([clock]);
    expect(readDashboardPresentation(input)).toBeNull();
  });
  test("invalid dashboard does not block a valid presentation", () => {
    const input = {
      dashboard: { version: 2, blocks: [] },
      dashboardPresentation: presentation,
    };
    expect(readDashboard(input)).toEqual([]);
    expect(readDashboardPresentation(input)).toEqual(presentation);
  });
});
