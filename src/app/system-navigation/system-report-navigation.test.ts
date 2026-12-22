import { describe, expect, it } from "vitest";
import {
  namedWorkspaceSystemReportPath,
  systemReportCreationContext,
  systemReportCreationPath,
  systemReportCreationPathForSystem,
  systemReportPath,
  systemReportReturnPath,
  workspaceSystemReportPath,
} from "../navigation-paths/system-report-navigation";

describe("systemReportPath", () => {
  it("keeps report editing inside the current workspace route", () => {
    expect(systemReportPath("quality-team", "report/one")).toBe(
      "/quality-team/reports/report%2Fone",
    );
  });

  it("uses the global report route outside a workspace URL", () => {
    expect(systemReportPath(undefined, "report-1")).toBe("/reports/report-1");
  });

  it("preserves the System catalog path and search when opening an editor", () => {
    expect(
      systemReportPath(
        "quality-team",
        "report-1",
        "/workspace/quality-team/systems/system-1/reports?query=release",
      ),
    ).toBe(
      "/quality-team/reports/report-1?returnTo=%2Fworkspace%2Fquality-team%2Fsystems%2Fsystem-1%2Freports%3Fquery%3Drelease",
    );
  });

  it("keeps UUID Workspace and System context while opening a Report", () => {
    expect(
      workspaceSystemReportPath(
        "workspace/north",
        "system/payments",
        "report/release",
        "/workspaces/workspace%2Fnorth/systems/system%2Fpayments/reports?query=release",
      ),
    ).toBe(
      "/workspaces/workspace%2Fnorth/systems/system%2Fpayments/reports/report%2Frelease?returnTo=%2Fworkspaces%2Fworkspace%252Fnorth%2Fsystems%2Fsystem%252Fpayments%2Freports%3Fquery%3Drelease",
    );
  });

  it("keeps named Workspace and System context while opening a Report", () => {
    expect(
      namedWorkspaceSystemReportPath(
        "quality/team",
        "system/payments",
        "report/release",
        "/quality%2Fteam/systems/system%2Fpayments/reports?query=release",
      ),
    ).toBe(
      "/quality%2Fteam/systems/system%2Fpayments/reports/report%2Frelease?returnTo=%2Fquality%252Fteam%2Fsystems%2Fsystem%252Fpayments%2Freports%3Fquery%3Drelease",
    );
  });
});

describe("systemReportReturnPath", () => {
  it("returns to the originating System report catalog", () => {
    expect(
      systemReportReturnPath(
        "/workspace/quality-team/systems/system-1/reports?query=release",
        "/quality-team/reports",
      ),
    ).toBe("/workspace/quality-team/systems/system-1/reports?query=release");
  });

  it("returns to a UUID-scoped System report catalog", () => {
    expect(
      systemReportReturnPath(
        "/workspaces/workspace-1/systems/system-1/reports?query=release",
        "/reports",
      ),
    ).toBe("/workspaces/workspace-1/systems/system-1/reports?query=release");
  });

  it("returns to a named Workspace System report catalog", () => {
    expect(
      systemReportReturnPath(
        "/quality-team/systems/system-1/reports?query=release",
        "/quality-team/reports",
      ),
    ).toBe("/quality-team/systems/system-1/reports?query=release");
  });

  it("falls back for a missing or unsafe return path", () => {
    expect(systemReportReturnPath(null, "/quality-team/reports")).toBe(
      "/quality-team/reports",
    );
    expect(
      systemReportReturnPath("https://example.com", "/quality-team/reports"),
    ).toBe("/quality-team/reports");
  });
});

describe("system report creation navigation", () => {
  it("preserves the current catalog and System when starting report creation", () => {
    expect(
      systemReportCreationPath(
        "/quality-team/reports/new",
        "/workspace/quality-team/systems/system-1/reports?query=release",
      ),
    ).toBe(
      "/quality-team/reports/new?returnTo=%2Fworkspace%2Fquality-team%2Fsystems%2Fsystem-1%2Freports%3Fquery%3Drelease",
    );
  });

  it("uses the selected System catalog as the return destination from global creation", () => {
    expect(
      systemReportCreationPathForSystem("quality-team", "system/1?draft"),
    ).toBe(
      "/quality-team/reports/new?returnTo=%2Fworkspace%2Fquality-team%2Fsystems%2Fsystem%252F1%253Fdraft%2Freports",
    );
  });

  it("keeps global System context when no workspace is selected", () => {
    expect(systemReportCreationPathForSystem(undefined, "system-1")).toBe(
      "/reports/new?returnTo=%2Fsystems%2Fsystem-1%2Freports",
    );
  });

  it("recovers a System handoff only from a validated report catalog path", () => {
    expect(
      systemReportCreationContext(
        "/workspace/quality-team/systems/system%2F1/reports?query=release",
      ),
    ).toEqual({
      returnPath:
        "/workspace/quality-team/systems/system%2F1/reports?query=release",
      systemId: "system/1",
    });
    expect(
      systemReportCreationContext(
        "/quality-team/systems/system%2F1/reports?query=release",
      ),
    ).toEqual({
      returnPath: "/quality-team/systems/system%2F1/reports?query=release",
      systemId: "system/1",
    });
    expect(systemReportCreationContext("https://example.com")).toBeNull();
  });
});
