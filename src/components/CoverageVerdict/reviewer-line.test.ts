import { describe, expect, it } from "vitest";
import type { Reviewer } from "../../coverage/coverage-types";
import { reviewerLine } from "./reviewer-line";

// A stand-in translator: the key, then the variables it was given.
const t = (
  key: string,
  variables: Record<string, string | number> = {},
): string => [key, ...Object.values(variables)].join(" ");

const reviewer = (overrides: Partial<Reviewer>): Reviewer => ({
  reviewer_kind: "human",
  reviewed_display_name: null,
  on_behalf_of_name: null,
  owner_known: false,
  owner_is_viewer: false,
  self_approved: false,
  ...overrides,
});

describe("reviewerLine", () => {
  it("says nobody reviewed when there is no reviewer", () => {
    expect(reviewerLine(null, t)).toBe("ui.coverage.reviewerNone");
  });
  it("shows a person by name", () => {
    expect(reviewerLine(reviewer({ reviewed_display_name: "Ofek" }), t)).toBe(
      "ui.coverage.reviewerHuman Ofek",
    );
  });
  it("shows a team member when a person has no usable name", () => {
    expect(reviewerLine(reviewer({ reviewed_display_name: null }), t)).toBe(
      "ui.coverage.reviewerTeamMember",
    );
  });
  it("shows the owner's agent by the owner's name", () => {
    expect(
      reviewerLine(
        reviewer({
          reviewer_kind: "agent",
          on_behalf_of_name: "Ofek",
        }),
        t,
      ),
    ).toBe("ui.coverage.reviewerAgent Ofek");
  });
  it("shows your agent when you own it and no name is known", () => {
    expect(
      reviewerLine(
        reviewer({ reviewer_kind: "agent", owner_is_viewer: true }),
        t,
      ),
    ).toBe("ui.coverage.reviewerAgentYou");
  });
  it("shows another member's agent when the owner is someone else", () => {
    expect(
      reviewerLine(reviewer({ reviewer_kind: "agent", owner_known: true }), t),
    ).toBe("ui.coverage.reviewerAgentOtherMember");
  });
  it("shows an unknown owner when the registry names no owner", () => {
    expect(reviewerLine(reviewer({ reviewer_kind: "agent" }), t)).toBe(
      "ui.coverage.reviewerAgentUnknownOwner",
    );
  });
});
