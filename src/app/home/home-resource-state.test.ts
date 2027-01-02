import { describe, expect, it } from "vitest";
import { ApiError } from "../../api-client/apiClient";
import { homeResourceFailure, homeResourceState } from "./home-resource-state";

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

  it("words a rejected sign-in as an access problem", () => {
    expect(
      homeResourceFailure([new ApiError("unauthorized", 401, "unauthorized")]),
    ).toBe("access");
  });

  it("keeps other failed summary calls on the load message", () => {
    expect(
      homeResourceFailure([
        new ApiError("boom", 500, "boom"),
        new TypeError("Failed to fetch"),
      ]),
    ).toBe("load");
    expect(homeResourceFailure([])).toBe("load");
  });

  it("prefers the access message when a 401 is among several failures", () => {
    expect(
      homeResourceFailure([
        new TypeError("Failed to fetch"),
        new ApiError("unauthorized", 401, "unauthorized"),
      ]),
    ).toBe("access");
  });
});
