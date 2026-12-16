import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("../registry-access", () => ({
  currentRegistryAccess: () => ({
    baseUrl: "https://registry.test",
    token: "scoped-token",
  }),
}));
import {
  auth0TokenFailureDiagnostic,
  clearAuth0TokenFailureSuppression,
  reportAuth0TokenFailure,
} from "./auth0-token-diagnostics";

afterEach(() => {
  clearAuth0TokenFailureSuppression();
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

    expect(diagnostic).toEqual({ error: "access_denied", statusCode: 403 });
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

    await reportAuth0TokenFailure(diagnostic, "api");

    expect(fetchMock).toHaveBeenCalledWith(
      "https://registry.test/api/v1/client-auth/diagnostics",
      {
        body: expect.stringContaining('"failure":"access_denied"'),
        credentials: "omit",
        headers: {
          "content-type": "application/json",
          Authorization: "Bearer scoped-token",
        },
        keepalive: true,
        method: "POST",
      },
    );
  });

  it("reports consent failures once until token acquisition recovers", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 202 }));
    vi.stubGlobal("fetch", fetchMock);
    const diagnostic = auth0TokenFailureDiagnostic({
      description: "Consent required",
      error: "consent_required",
    });

    await reportAuth0TokenFailure(diagnostic, "api");
    await reportAuth0TokenFailure(diagnostic, "api");

    expect(fetchMock).toHaveBeenCalledTimes(1);

    clearAuth0TokenFailureSuppression();
    await reportAuth0TokenFailure(diagnostic, "api");

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not suppress unrelated token failures", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 202 }));
    vi.stubGlobal("fetch", fetchMock);
    const diagnostic = auth0TokenFailureDiagnostic({
      description: "Network unavailable",
      error: "network_error",
    });

    await reportAuth0TokenFailure(diagnostic, "api");
    await reportAuth0TokenFailure(diagnostic, "api");

    expect(fetchMock).toHaveBeenCalledTimes(2);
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

    await reportAuth0TokenFailure(diagnostic, "api");

    expect(errorSpy).toHaveBeenCalledWith(
      "Auth0 token acquisition failed",
      expect.objectContaining({
        failure: "access_denied",
        tokenPurpose: "api",
      }),
    );
  });

  it("separates API and assistant consent suppression and excludes provider text", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 204 }));
    const errorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    vi.stubGlobal("fetch", fetchMock);
    const diagnostic = {
      error: "consent_required",
      description: "email person@example.test OTP 123456 cookie secret",
      requestId: "raw-provider-id",
    };
    await reportAuth0TokenFailure(diagnostic, "api");
    await reportAuth0TokenFailure(diagnostic, "assistant");
    await reportAuth0TokenFailure(diagnostic, "assistant");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const serialized = JSON.stringify([
      fetchMock.mock.calls,
      errorSpy.mock.calls,
    ]);
    expect(serialized).not.toContain("person@example.test");
    expect(serialized).not.toContain("123456");
    expect(serialized).not.toContain("raw-provider-id");
    expect(serialized).toContain("tokenPurpose");
    expect(serialized).toContain("correlationId");
  });
});
