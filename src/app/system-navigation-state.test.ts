import { describe, expect, it } from "vitest";

import { currentSystemNavigationPath } from "./system-navigation-state";

describe("currentSystemNavigationPath", () => {
  const paths = [
    "/systems/system-1",
    "/systems/system-1/settings",
    "/systems/system-1/environments",
    "/systems/system-1/flows",
    "/systems/system-1/reports",
    "/systems/system-1/runs",
    "/systems/system-1/runs/history",
  ];

  it("keeps the parent Flow, Report, and Run tab current on detail routes", () => {
    expect(
      currentSystemNavigationPath("/systems/system-1/flows/flow-1", paths),
    ).toBe("/systems/system-1/flows");
    expect(
      currentSystemNavigationPath("/systems/system-1/reports/report-1", paths),
    ).toBe("/systems/system-1/reports");
    expect(
      currentSystemNavigationPath("/systems/system-1/runs/run-1", paths),
    ).toBe("/systems/system-1/runs");
  });

  it("keeps Run history distinct from the broader Run tab", () => {
    expect(
      currentSystemNavigationPath("/systems/system-1/runs/history", paths),
    ).toBe("/systems/system-1/runs/history");
  });

  it("keeps the System Flows tab current while creating a Flow", () => {
    expect(
      currentSystemNavigationPath(
        "/systems/system-1/flow/new",
        paths,
        new Map([["/systems/system-1/flows", ["/systems/system-1/flow"]]]),
      ),
    ).toBe("/systems/system-1/flows");
  });

  it("does not mark a tab current for a different System", () => {
    expect(
      currentSystemNavigationPath("/systems/system-2/flows/flow-1", paths),
    ).toBeUndefined();
  });

  it("keeps every tab inactive until Next supplies a pathname", () => {
    expect(currentSystemNavigationPath(null, paths)).toBeUndefined();
  });
});
