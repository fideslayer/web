import { describe, expect, it } from "vitest";
import { evidenceCounts, readReviewer } from "./coverage-queries";

describe("readReviewer", () => {
  it("returns null when nobody reviewed", () => {
    expect(readReviewer({})).toBeNull();
  });
  it("prefers the registry reviewer kind over the channel", () => {
    const reviewer = readReviewer({
      reviewed_by: "owner-id",
      reviewed_via: "person",
      reviewer_kind: "agent",
      on_behalf_of_name: "Ofek",
      self_approved: true,
    });
    expect(reviewer).toMatchObject({
      reviewer_kind: "agent",
      on_behalf_of_name: "Ofek",
      self_approved: true,
    });
  });
  it("falls back to the channel for older registries", () => {
    const reviewer = readReviewer({ reviewed_by: "x", reviewed_via: "agent" });
    expect(reviewer?.reviewer_kind).toBe("agent");
  });
});

describe("evidenceCounts", () => {
  it("counts artifacts as files and steps with a note as text notes", () => {
    expect(
      evidenceCounts({
        artifact_manifest: [1, 2],
        run: { steps: [{ note: "a" }, {}, { note: "b" }] },
      }),
    ).toEqual({ files: 2, notes: 2 });
  });
});
