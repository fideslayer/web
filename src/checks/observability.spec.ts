import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { tracePropagationOrigins } from "../observability/observability";

describe("tracePropagationOrigins", () => {
  it("allows W3C trace context for the page and the registry", () => {
    expect(
      tracePropagationOrigins(
        "https://app.example.test",
        "https://registry.example.test/api",
      ),
    ).toEqual(["https://app.example.test", "https://registry.example.test"]);
  });

  it("deduplicates the same-origin registry", () => {
    expect(tracePropagationOrigins("http://localhost:5173", "")).toEqual([
      "http://localhost:5173",
    ]);
  });

  it("never includes the auth service origin", () => {
    const origins = tracePropagationOrigins(
      "https://app.example.test",
      "https://registry.example.test",
    );
    expect(origins).not.toContain("https://auth.example.test");
  });

  it("does not read the auth service base URL", () => {
    const source = readFileSync(
      new URL("../observability/observability.ts", import.meta.url),
      "utf8",
    );
    expect(source).not.toContain("__AUTH_SERVICE_BASE_URL__");
    expect(source).not.toContain("__API_BASE_URL__");
  });
});
