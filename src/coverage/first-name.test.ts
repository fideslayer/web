import { describe, expect, it } from "vitest";
import { firstName } from "./first-name";

describe("firstName", () => {
  it("returns the first word of a name", () => {
    expect(firstName("Ofek Smith")).toBe("Ofek");
    expect(firstName("  Dana K. ")).toBe("Dana");
    expect(firstName("Ofek")).toBe("Ofek");
  });
  it("returns null for no name or a blank name", () => {
    expect(firstName(null)).toBeNull();
    expect(firstName(undefined)).toBeNull();
    expect(firstName("")).toBeNull();
    expect(firstName("   ")).toBeNull();
  });
  it("returns null for an email, which is not a name", () => {
    expect(firstName("ofek@example.com")).toBeNull();
    expect(firstName("ofek@example.com (work)")).toBeNull();
  });
});
