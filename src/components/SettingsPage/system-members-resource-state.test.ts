import { describe, expect, it } from "vitest";
import { systemMembersResourceState } from "./system-members-resource-state";

describe("systemMembersResourceState", () => {
  it("keeps member management unavailable after a failed request", () => {
    expect(systemMembersResourceState(true, true)).toBe("unavailable");
    expect(systemMembersResourceState(false, true)).toBe("unavailable");
  });

  it("shows loading only while the membership request is pending", () => {
    expect(systemMembersResourceState(true, false)).toBe("loading");
  });

  it("makes member management available once data has loaded", () => {
    expect(systemMembersResourceState(false, false)).toBe("ready");
  });
});
