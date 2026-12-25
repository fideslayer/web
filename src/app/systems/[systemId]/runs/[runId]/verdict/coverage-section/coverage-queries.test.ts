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
  it("names the owner of an agent when the registry sends no name", () => {
    const evidence = {
      reviewed_by: "auth0|a",
      reviewed_via: "agent" as const,
      on_behalf_of: "auth0|a",
    };
    const viewer = { sub: "auth0|a", name: "Dana K." };
    expect(readReviewer(evidence, viewer)?.on_behalf_of_name).toBe("Dana K.");
    expect(
      readReviewer(evidence, { ...viewer, sub: "auth0|b" })?.on_behalf_of_name,
    ).toBeNull();
  });
  it("keeps the registry owner name over the viewer name", () => {
    const evidence = {
      reviewed_by: "auth0|a",
      reviewed_via: "agent" as const,
      on_behalf_of: "auth0|a",
      on_behalf_of_name: "Registry K.",
    };
    const viewer = { sub: "auth0|a", name: "Dana K." };
    expect(readReviewer(evidence, viewer)?.on_behalf_of_name).toBe(
      "Registry K.",
    );
  });
  it("never names a person reviewer with the viewer name", () => {
    const evidence = {
      reviewed_by: "auth0|a",
      reviewed_via: "person" as const,
      reviewed_display_name: null,
    };
    const viewer = { sub: "auth0|a", name: "Dana K." };
    expect(readReviewer(evidence, viewer)?.on_behalf_of_name).toBeNull();
  });
  it("takes reviewed_by as the owner when on_behalf_of is absent", () => {
    const evidence = { reviewed_by: "auth0|a", reviewed_via: "agent" as const };
    const viewer = { sub: "auth0|a", name: "Dana K." };
    expect(readReviewer(evidence, viewer)?.on_behalf_of_name).toBe("Dana K.");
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
