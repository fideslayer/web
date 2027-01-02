import { describe, expect, it } from "vitest";
import { ApiError } from "../../api-client/apiClient";
import { homeResourceState, isUnauthorizedError } from "./home-resource-state";

describe("homeResourceState", () => {
  it("keeps the dashboard pending until every summary resource settles", () => {
    expect(homeResourceState({ isError: false, isPending: true })).toBe(
      "loading",
    );
  });

  it("shows an unavailable state rather than a misleading empty dashboard", () => {
    expect(homeResourceState({ isError: true, isPending: false })).toBe(
      "error",
    );
  });

  it("renders dashboard content only after its resources load successfully", () => {
    expect(homeResourceState({ isError: false, isPending: false })).toBe(
      "ready",
    );
  });
});

describe("isUnauthorizedError", () => {
  it("recognises a 401 registry answer as an expired session", () => {
    expect(isUnauthorizedError(new ApiError("unauthorized", 401, ""))).toBe(
      true,
    );
  });

  it("keeps other registry failures and network errors on the connection copy", () => {
    expect(isUnauthorizedError(new ApiError("boom", 500, ""))).toBe(false);
    expect(isUnauthorizedError(new TypeError("Failed to fetch"))).toBe(false);
  });
});
