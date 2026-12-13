import { describe, expect, it } from "vitest";
import { formatActorName } from "./formatActorName";

describe("formatActorName", () => {
  it("shows only the person name when a person acted", () => {
    expect(formatActorName("Dana K.", "person", "via agent")).toBe("Dana K.");
  });

  it("appends the agent label when an agent acted for the person", () => {
    expect(formatActorName("Dana K.", "agent", "via agent")).toBe(
      "Dana K. · via agent",
    );
  });

  it("shows only the name when the acting kind is unknown", () => {
    expect(formatActorName("Dana K.", null, "via agent")).toBe("Dana K.");
  });

  it("renders nothing for old rows with no actor name", () => {
    expect(formatActorName(null, "agent", "via agent")).toBeNull();
    expect(formatActorName("", "person", "via agent")).toBeNull();
  });
});
