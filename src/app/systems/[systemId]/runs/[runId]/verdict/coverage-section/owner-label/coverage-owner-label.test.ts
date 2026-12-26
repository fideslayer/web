import { describe, expect, it } from "vitest";
import { readReviewer } from "../coverage-queries";

describe("readReviewer owner label", () => {
  it("marks the owner viewing their own agent with no name as the viewer", () => {
    const evidence = {
      reviewed_by: "auth0|a",
      reviewed_via: "agent" as const,
      on_behalf_of: "auth0|a",
    };
    expect(readReviewer(evidence, { sub: "auth0|a" })).toMatchObject({
      on_behalf_of_name: null,
      owner_is_viewer: true,
      owner_known: false,
    });
  });
  it("treats a viewer with no session id as another person", () => {
    const evidence = {
      reviewed_by: "auth0|a",
      reviewed_via: "agent" as const,
      on_behalf_of: "auth0|a",
    };
    expect(readReviewer(evidence, {})).toMatchObject({
      owner_is_viewer: false,
      owner_known: true,
    });
  });
  it("names the owner by first name when the registry sends no name", () => {
    const evidence = {
      reviewed_by: "auth0|a",
      reviewed_via: "agent" as const,
      on_behalf_of: "auth0|a",
    };
    const viewer = { sub: "auth0|a", name: "Dana K." };
    expect(readReviewer(evidence, viewer)?.on_behalf_of_name).toBe("Dana");
    expect(
      readReviewer(evidence, { ...viewer, sub: "auth0|b" })?.on_behalf_of_name,
    ).toBeNull();
  });
  it("keeps the registry owner first name over the viewer name", () => {
    const evidence = {
      reviewed_by: "auth0|a",
      reviewed_via: "agent" as const,
      on_behalf_of: "auth0|a",
      on_behalf_of_name: "Registry K.",
    };
    const viewer = { sub: "auth0|a", name: "Dana K." };
    expect(readReviewer(evidence, viewer)?.on_behalf_of_name).toBe("Registry");
  });
  it("takes reviewed_by as the owner when on_behalf_of is absent", () => {
    const evidence = { reviewed_by: "auth0|a", reviewed_via: "agent" as const };
    const viewer = { sub: "auth0|a", name: "Dana K." };
    expect(readReviewer(evidence, viewer)?.on_behalf_of_name).toBe("Dana");
  });
  it("knows the owner id but shows no name to another member", () => {
    const evidence = {
      reviewed_by: "auth0|a",
      reviewed_via: "agent" as const,
      on_behalf_of: "auth0|a",
    };
    const reviewer = readReviewer(evidence, {
      sub: "auth0|b",
      name: "Dana K.",
    });
    expect(reviewer).toMatchObject({
      on_behalf_of_name: null,
      owner_known: true,
    });
  });
  it("knows no owner when no owner id is recorded", () => {
    const evidence = {
      reviewed_via: "agent" as const,
      reviewed_display_name: "Agent",
    };
    expect(readReviewer(evidence, { sub: "auth0|b" })).toMatchObject({
      on_behalf_of_name: null,
      owner_known: false,
    });
  });
  it("uses the viewer given name before the full name", () => {
    const evidence = {
      reviewed_by: "auth0|a",
      reviewed_via: "agent" as const,
      on_behalf_of: "auth0|a",
    };
    const viewer = { sub: "auth0|a", given_name: "Dana", name: "Dana Kim" };
    expect(readReviewer(evidence, viewer)?.on_behalf_of_name).toBe("Dana");
  });
  it("treats an email viewer name as no name, so the owner is the viewer", () => {
    const evidence = {
      reviewed_by: "auth0|a",
      reviewed_via: "agent" as const,
      on_behalf_of: "auth0|a",
    };
    const viewer = { sub: "auth0|a", name: "dana@example.com" };
    expect(readReviewer(evidence, viewer)).toMatchObject({
      on_behalf_of_name: null,
      owner_is_viewer: true,
      owner_known: false,
    });
  });
  it("treats an email registry owner name as no name", () => {
    const evidence = {
      reviewed_by: "auth0|a",
      reviewed_via: "agent" as const,
      on_behalf_of: "auth0|a",
      on_behalf_of_name: "dana@example.com",
    };
    expect(readReviewer(evidence, { sub: "auth0|a" })).toMatchObject({
      on_behalf_of_name: null,
      owner_is_viewer: true,
    });
    expect(readReviewer(evidence, { sub: "auth0|b" })).toMatchObject({
      on_behalf_of_name: null,
      owner_known: true,
    });
  });
  it("shows a person reviewer by first name and drops an email", () => {
    expect(
      readReviewer({
        reviewed_by: "auth0|c",
        reviewed_via: "person",
        reviewed_display_name: "Ofek Smith",
      }),
    ).toMatchObject({ reviewed_display_name: "Ofek" });
    expect(
      readReviewer({
        reviewed_by: "auth0|c",
        reviewed_via: "person",
        reviewed_display_name: "ofek@example.com",
      }),
    ).toMatchObject({ reviewed_display_name: null });
  });
});
