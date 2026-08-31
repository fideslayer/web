import { describe, expect, it } from "vitest";
import { systemAccessRoleSummary } from "./systemAccessRoleSummary";

describe("systemAccessRoleSummary", () => {
  it("counts each explicit System access role", () => {
    expect(
      systemAccessRoleSummary([
        { system_id: "system-1", user_id: "user-1", role: "owner" },
        { system_id: "system-1", user_id: "user-2", role: "manager" },
        { system_id: "system-1", user_id: "user-3", role: "viewer" },
        { system_id: "system-1", user_id: "user-4", role: "viewer" },
      ]),
    ).toEqual({ owner: 1, manager: 1, viewer: 2 });
  });

  it("returns zeroes when the System has no explicit members", () => {
    expect(systemAccessRoleSummary([])).toEqual({
      owner: 0,
      manager: 0,
      viewer: 0,
    });
  });
});
