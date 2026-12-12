import { describe, expect, it } from "vitest";

import { tokenAccessResourceState } from "./token-access-resource-state";

describe("tokenAccessResourceState", () => {
  it("keeps the profile loading until its query settles", () => {
    expect(tokenAccessResourceState({ isError: false, isPending: true })).toBe(
      "loading",
    );
  });

  it("prioritizes an unavailable profile over a stale loading flag", () => {
    expect(tokenAccessResourceState({ isError: true, isPending: true })).toBe(
      "unavailable",
    );
  });

  it("renders the editor only after the profile is available", () => {
    expect(tokenAccessResourceState({ isError: false, isPending: false })).toBe(
      "ready",
    );
  });
});
