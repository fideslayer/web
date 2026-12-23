import { describe, expect, it } from "vitest";
import { ApiError } from "../../api-client/apiClient";
import { shouldRetryQuery } from "./queryClient";

describe("query retry", () => {
  it("does not retry a 401, so the sign-in prompt appears without waiting", () => {
    expect(shouldRetryQuery(0, new ApiError("unauthorized", 401, ""))).toBe(
      false,
    );
  });

  it("keeps retrying other failures twice", () => {
    expect(shouldRetryQuery(0, new ApiError("boom", 500, ""))).toBe(true);
    expect(shouldRetryQuery(1, new TypeError("Failed to fetch"))).toBe(true);
    expect(shouldRetryQuery(2, new TypeError("Failed to fetch"))).toBe(false);
  });
});
