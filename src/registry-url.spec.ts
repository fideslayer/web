import { describe, expect, it } from "vitest";
import { parseRegistryUrl } from "./registry-url";

describe("parseRegistryUrl", () => {
  it("treats empty input as the hosted default", () => {
    expect(parseRegistryUrl("   ")).toBeNull();
  });

  it("accepts an https address and drops trailing slashes", () => {
    expect(parseRegistryUrl(" https://registry.example.com/ ")).toBe(
      "https://registry.example.com",
    );
  });

  it("rejects http, other schemes, and malformed input", () => {
    expect(parseRegistryUrl("http://registry.example.com")).toBeUndefined();
    expect(parseRegistryUrl("javascript:alert(1)")).toBeUndefined();
    expect(parseRegistryUrl("not a url")).toBeUndefined();

    expect(
      parseRegistryUrl("https://user:token@registry.example.com"),
    ).toBeUndefined();
  });

  it("keeps only the origin and path, so no query or fragment is stored", () => {
    expect(parseRegistryUrl("https://registry.example.com/x?token=1#f")).toBe(
      "https://registry.example.com/x",
    );
  });
});
