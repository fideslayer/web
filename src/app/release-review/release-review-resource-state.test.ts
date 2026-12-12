import { describe, expect, it } from "vitest";
import { releaseReviewResourceState } from "./release-review-resource-state";

describe("releaseReviewResourceState", () => {
  it("waits until every resource needed for a release review is available", () => {
    expect(
      releaseReviewResourceState([
        { isError: false, isPending: false },
        { isError: false, isPending: true },
        { isError: false, isPending: false },
      ]),
    ).toBe("loading");
  });

  it("prioritizes recovery when any required resource fails", () => {
    expect(
      releaseReviewResourceState([
        { isError: false, isPending: true },
        { isError: true, isPending: false },
      ]),
    ).toBe("error");
  });

  it("keeps showing loaded data when a background refetch fails", () => {
    expect(
      releaseReviewResourceState([
        { data: [], isError: true, isPending: false },
        { data: [], isError: false, isPending: false },
      ]),
    ).toBe("ready");
  });

  it("renders the review only when every resource is ready", () => {
    expect(
      releaseReviewResourceState([
        { isError: false, isPending: false },
        { isError: false, isPending: false },
        { isError: false, isPending: false },
      ]),
    ).toBe("ready");
  });
});
