import { describe, expect, test } from "vitest";
import { writeApprovalSchema, writeGrantsSchema } from "./write-approval";

describe("write approval trust boundary", () => {
  test.each([
    {},
    { reason: "write_approval", id: "x", metadata: { actionRequests: [] } },
    {
      reason: "write_approval",
      id: "",
      metadata: { actionRequests: [{ name: "delete", args: {} }] },
    },
    {
      reason: "read",
      id: "x",
      metadata: { actionRequests: [{ name: "delete", args: {} }] },
    },
    {
      reason: "write_approval",
      id: "x",
      metadata: { actionRequests: [{ name: "delete", args: "model prose" }] },
    },
  ])("rejects incomplete or non-write metadata: %j", (value) => {
    expect(writeApprovalSchema.safeParse(value).success).toBe(false);
  });
  test("retains resource values as data, not markup", () => {
    const value = {
      reason: "write_approval",
      id: "x",
      metadata: {
        actionRequests: [
          {
            name: "update_system",
            args: {
              name: "<script>alert(1)</script>",
              enabled: false,
              revision: 0,
            },
          },
        ],
      },
    };
    expect(writeApprovalSchema.parse(value)).toEqual(value);
  });
  test("does not treat arbitrary state as grants", () => {
    expect(
      writeGrantsSchema.safeParse({ alwaysApprovedTools: true }).success,
    ).toBe(false);
    expect(writeGrantsSchema.parse({ alwaysApprovedTools: [] })).toEqual({
      alwaysApprovedTools: [],
    });
  });
});
