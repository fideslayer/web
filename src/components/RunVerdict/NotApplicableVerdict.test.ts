import { describe, expect, it } from "vitest";
import { splitReason } from "./NotApplicableVerdict";

describe("splitReason", () => {
  it("uses the first sentence as the title and the rest as the body", () => {
    expect(splitReason("Docs only. No Flow covers documentation.")).toEqual({
      title: "Docs only.",
      body: "No Flow covers documentation.",
    });
  });

  it("keeps a reason without a sentence end as the whole title", () => {
    expect(splitReason("  Docs only  ")).toEqual({
      title: "Docs only",
      body: "",
    });
  });

  it("does not split on a dot inside a file name", () => {
    expect(splitReason("Only README.md changed. Nothing else.")).toEqual({
      title: "Only README.md changed.",
      body: "Nothing else.",
    });
  });
});
