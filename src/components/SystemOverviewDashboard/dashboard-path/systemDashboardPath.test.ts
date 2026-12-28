import { describe, expect, it } from "vitest";
import { systemDashboardPath } from "./systemDashboardPath";

describe("systemDashboardPath", () => {
  it("opens the unscoped System dashboard after validation history exists", () => {
    expect(systemDashboardPath(null, "Customer portal")).toBe(
      "/systems/Customer%20portal",
    );
  });

  it("keeps the selected workspace in the System dashboard path", () => {
    expect(systemDashboardPath("Development", "Customer portal")).toBe(
      "/workspace/Development/systems/Customer%20portal",
    );
  });
});
