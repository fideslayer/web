import { describe, expect, it } from "vitest";
import { systemReportPath } from "./system-report-navigation";

describe("systemReportPath", () => {
  it("keeps report editing inside the current workspace route", () => {
    expect(systemReportPath("quality-team", "report/one")).toBe(
      "/quality-team/reports/report%2Fone",
    );
  });

  it("uses the global report route outside a workspace URL", () => {
    expect(systemReportPath(undefined, "report-1")).toBe("/reports/report-1");
  });
});
