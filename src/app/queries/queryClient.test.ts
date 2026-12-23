import { describe, expect, it } from "vitest";
import { ApiError } from "../../api-client/apiClient";
import { queryClient } from "./queryClient";

describe("queryClient retry", () => {
  const retry = queryClient.getDefaultOptions().queries?.retry as (
    failureCount: number,
    error: unknown,
  ) => boolean;

  it("does not retry a 401, so the sign-in prompt appears without waiting", () => {
    expect(retry(0, new ApiError("unauthorized", 401, ""))).toBe(false);
  });

  it("keeps retrying other failures twice", () => {
    expect(retry(0, new ApiError("boom", 500, ""))).toBe(true);
    expect(retry(1, new TypeError("Failed to fetch"))).toBe(true);
    expect(retry(2, new TypeError("Failed to fetch"))).toBe(false);
  });
});
