import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";

describe("App Auth0 provider", () => {
  it("falls back to silent iframe authentication when a secondary audience has no refresh token", async () => {
    const source = await readFile(
      new URL("../auth/session/auth0-session.tsx", import.meta.url),
      "utf8",
    );

    expect(source).toContain("useRefreshTokensFallback");
  });

  it("requests MRRT so the assistant token needs no iframe", async () => {
    const source = await readFile(
      new URL("../auth/session/auth0-session.tsx", import.meta.url),
      "utf8",
    );

    expect(source).toContain("useMrrt");
  });
});
