import { describe, expect, it } from "vitest";
import { readReviewer } from "./coverage-queries";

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
});
