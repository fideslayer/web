import { describe, expect, test } from "vitest";
import { readDashboard } from "./dashboard-state";

const clock = { id: "clock-1", type: "clock", home: "11", timeZone: "UTC" };
const systems = {
  id: "workspace-systems-1",
  type: "workspace-systems",
  home: "12",
};
const state = (blocks: unknown[]) => ({ dashboard: { version: 1, blocks } });

describe("workspace-systems checkpoint blocks", () => {
  test("mixed clocks and systems parse together, preserving siblings", () => {
    const input = { ...state([clock, systems]), writeApproval: { keep: 1 } };
    const before = structuredClone(input);
    expect(readDashboard(input)).toEqual([clock, systems]);
    expect(input).toEqual(before);
  });
  test.each([
    state([{ ...systems, timeZone: "UTC" }]),
    state([{ ...systems, settings: {} }]),
    state([clock, { ...systems, home: "11" }]),
    state([clock, { ...systems, id: "clock-1" }]),
    state([clock, { ...systems, type: "systems" }]),
    state([systems, { ...clock, home: "32" }]),
  ])("rejects the whole snapshot atomically: %j", (input) => {
    expect(readDashboard(input)).toEqual([]);
  });
});
