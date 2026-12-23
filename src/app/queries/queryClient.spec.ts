import { expect, it } from "vitest";
import { RegistryAccessError } from "../../registry/registry-workspace-wait";
import { queryClient } from "./queryClient";

it("retries twice, but never after a workspace wait timeout", () => {
  const retry = queryClient.getDefaultOptions().queries?.retry as (
    failureCount: number,
    error: Error,
  ) => boolean;
  const timeout = new RegistryAccessError("workspaceWaitTimeout", "late");

  expect([retry(1, new Error("boom")), retry(2, new Error("boom"))]).toEqual([
    true,
    false,
  ]);
  expect(retry(0, timeout)).toBe(false);
});
