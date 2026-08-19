import { afterEach, describe, expect, it, vi } from "vitest";
import {
  auth0TokenFailureDiagnostic,
  reportAuth0TokenFailure,
} from "./auth0-token-diagnostics";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Auth0 token failure diagnostics", () => {
  it("keeps only approved, redacted provider diagnostic fields", () => {
    const token = "eyJhbGciOiJub25lIn0.secret.signature";
    const diagnostic = auth0TokenFailureDiagnostic({
      code: "access_denied",
      description: `Denied at https://tenant.example/oauth/token?code=auth-code&access_token=${token}`,
      error: "access_denied",
      name: `Auth0Error ${token}`,
      requestId: "req_123",
      statusCode: 403,
      token,
    });

    expect(diagnostic).toEqual({
      code: "access_denied",
      description: expect.stringContaining("[redacted-url]"),
      error: "access_denied",
      name: "Auth0Error [redacted]",
      requestId: "req_123",
      statusCode: 403,
    });
    expect(JSON.stringify(diagnostic)).not.toContain(token);
    expect(JSON.stringify(diagnostic)).not.toContain("auth-code");
    expect(JSON.stringify(diagnostic)).not.toContain("tenant.example");
    expect(diagnostic).not.toHaveProperty("token");
  });

  it("posts the sanitized diagnostic without an authorization header", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 202 }));
    vi.stubGlobal("fetch", fetchMock);
    const diagnostic = auth0TokenFailureDiagnostic({
      description: "access denied",
      error: "access_denied",
      statusCode: 403,
    });

    await reportAuth0TokenFailure(diagnostic);

    expect(fetchMock).toHaveBeenCalledWith("/api/v1/client-auth/diagnostics", {
      body: expect.any(String),
      headers: { "content-type": "application/json" },
      keepalive: true,
      method: "POST",
    });
    const request = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(request.body as string)).toMatchObject({
      failure: "access_denied",
      httpStatus: 403,
    });
  });

  it("logs the structured sanitized diagnostic when reporting fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("network unavailable")),
    );
    const errorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    const diagnostic = auth0TokenFailureDiagnostic({
      description: "access denied",
      error: "access_denied",
      statusCode: 403,
    });

    await reportAuth0TokenFailure(diagnostic);

    expect(errorSpy).toHaveBeenCalledWith(
      "Auth0 token acquisition failed",
      diagnostic,
    );
  });

  it("reports failures from both Auth0 silent-token acquisition paths", async () => {
    const { readFile } = await import("node:fs/promises");
    const [apiProvider, refreshingToken] = await Promise.all([
      readFile(new URL("use-api-token-provider.ts", import.meta.url), "utf8"),
      readFile(
        new URL("use-refreshing-access-token.ts", import.meta.url),
        "utf8",
      ),
    ]);

    expect(apiProvider).toContain(
      "reportAuth0TokenFailure(auth0TokenFailureDiagnostic(error_))",
    );
    expect(refreshingToken).toContain(
      "reportAuth0TokenFailure(auth0TokenFailureDiagnostic(error))",
    );
  });
});
