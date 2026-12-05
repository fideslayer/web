import { describe, expect, it } from "vitest";

import {
  isSystemApprovalScope,
  systemApprovalScope,
} from "./systemApprovalScope";

describe("systemApprovalScope", () => {
  it("defaults to head_commit when the registry omits the field", () => {
    expect(systemApprovalScope({})).toBe("head_commit");
  });

  it("keeps the pull request scope when the registry returns it", () => {
    expect(systemApprovalScope({ approval_scope: "pull_request" })).toBe(
      "pull_request",
    );
  });

  it("accepts only the two contract values from form input", () => {
    expect(isSystemApprovalScope("head_commit")).toBe(true);
    expect(isSystemApprovalScope("pull_request")).toBe(true);
    expect(isSystemApprovalScope("branch")).toBe(false);
    expect(isSystemApprovalScope(null)).toBe(false);
  });
});
