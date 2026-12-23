import { describe, expect, it } from "vitest";
import { tracePropagationOrigins } from "../observability/observability";
import { routeTemplateFor } from "../observability/route-template";

describe("tracePropagationOrigins", () => {
  it("allows W3C trace context for the configured cross-origin API", () => {
    expect(
      tracePropagationOrigins(
        "http://localhost:5173",
        "http://127.0.0.1:8877/api/v1",
      ),
    ).toEqual(["http://localhost:5173", "http://127.0.0.1:8877"]);
  });

  it("deduplicates the same-origin API", () => {
    expect(tracePropagationOrigins("http://localhost:5173", "")).toEqual([
      "http://localhost:5173",
    ]);
  });

  it("never sends trace context to a workspace registry origin", () => {
    const origins = tracePropagationOrigins(
      "https://app.example.test",
      "https://auth.example.test/api",
    );
    expect(origins).toEqual([
      "https://app.example.test",
      "https://auth.example.test",
    ]);
    expect(origins).not.toContain("https://registry.customer.test");
  });
});

describe("routeTemplateFor", () => {
  it("keeps literal route words and replaces identifiers, tokens, and the query", () => {
    expect(
      routeTemplateFor(
        "https://registry.example/api/v1/systems/10000000-0000-4000-8000-000000000001/reports?token=abc",
      ),
    ).toBe("/api/v1/systems/:id/reports");
    expect(routeTemplateFor("/artifacts/Report%20Q3.png")).toBe(
      "/artifacts/:id",
    );
  });

  it("replaces UUIDs whose first character is a letter", () => {
    expect(
      routeTemplateFor(
        "https://registry.example/api/v1/systems/a1b2c3d4-e5f6-4789-8abc-def012345678/reports",
      ),
    ).toBe("/api/v1/systems/:id/reports");
  });

  it("replaces lowercase identifiers that contain digits", () => {
    expect(routeTemplateFor("/api/v1/teams/acme2/members")).toBe(
      "/api/v1/teams/:id/members",
    );
  });
});
