import { describe, expect, test } from "vitest";
import { readDashboard } from "./dashboard-state";

const clock = { id: "clock-1", type: "clock", home: "11" };
const quickActions = {
  id: "quick-actions-1",
  type: "quick-actions",
  home: "12",
};
const state = (blocks: unknown[]) => ({ dashboard: { version: 1, blocks } });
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
  ])("rejects invalid snapshots atomically: %j", (input) => {
    expect(readDashboard(input)).toEqual([]);
  });
  test.each(["UTC", "America/New_York", "Asia/Jerusalem"])(
    "accepts IANA timezone %s",
    (timeZone) => {
      expect(readDashboard(state([{ ...clock, timeZone }]))).toEqual([
        { ...clock, timeZone },
      ]);
    },
  );
  test("accepts the stateless quick-actions plugin", () => {
    expect(readDashboard(state([quickActions]))).toEqual([quickActions]);
  });
});
