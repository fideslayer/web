import { readFile } from "node:fs/promises";
import { afterEach, describe, expect, it, vi } from "vitest";
afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

describe("Auth Service workspace client", () => {
  it("classifies a 401 workspace response so the app can recover authentication", async () => {
    vi.stubGlobal("window", { __AUTH_SERVICE_BASE_URL__: "http://web.test" });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "unauthorized" }), {
          headers: { "content-type": "application/json" },
          status: 401,
        }),
      ),
    );
    const { UnauthorizedWorkspaceRequestError, listWorkspaces } =
      await import("./auth-service-client");

    await expect(listWorkspaces()).rejects.toBeInstanceOf(
      UnauthorizedWorkspaceRequestError,
    );
  }, 60_000); // A cold import of the generated client after resetModules; 5 s is too short under host load.

  it("deletes the account through the Auth Service proxy, not the Registry API", async () => {
    vi.stubGlobal("window", { __API_BASE_URL__: "http://web.test" });
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    const { deleteAccount } = await import("./auth-service-client");

    await deleteAccount();

    const request = fetchMock.mock.calls[0]?.[0];
    expect(request).toBeInstanceOf(Request);
    expect(request.method).toBe("DELETE");
    expect(request.url).toBe("http://web.test/auth/v1/account");
  }, 60_000);

  it("rewrites the public account path to the internal Auth Service proxy", async () => {
    const nextConfig = await readFile(
      new URL("../../next.config.mjs", import.meta.url),
      "utf8",
    );

    expect(nextConfig).toContain('source: "/auth/v1/account"');
    expect(nextConfig).toContain('destination: "/api/internal/auth/account"');
  });

  it("does not retry an unauthorized workspace request and notifies the auth shell", async () => {
    const source = await readFile(
      new URL(
        "../app/queries/workspaces/useWorkspacesQuery.ts",
        import.meta.url,
      ),
      "utf8",
    );
    const contextSource = await readFile(
      new URL("../auth/workspace-context.tsx", import.meta.url),
      "utf8",
    );
    const authenticatedAppSource = await readFile(
      new URL("../auth/AuthenticatedRoute.tsx", import.meta.url),
      "utf8",
    );

    expect(source).toContain("UnauthorizedWorkspaceRequestError");
    expect(source).toContain("retry: (_, error) =>");
    expect(source).toContain(
      "!(error instanceof UnauthorizedWorkspaceRequestError)",
    );
    expect(contextSource).toContain("onUnauthorized?.()");
    expect(authenticatedAppSource).toContain("queryClient.clear()");
    expect(authenticatedAppSource).toContain("returnTo={signInReturnTo}");
  });

  it("uses the public workspace proxy instead of the Registry API proxy", async () => {
    const source = await readFile(
      new URL("auth-service-client.ts", import.meta.url),
      "utf8",
    );

    const nextConfig = await readFile(
      new URL("../../next.config.mjs", import.meta.url),
      "utf8",
    );
    const workspaceProxy = await readFile(
      new URL("../server/auth-service-proxy.ts", import.meta.url),
      "utf8",
    );

    expect(source).toContain("baseUrl: `${authServiceOrigin}/auth`");
    expect(source).not.toContain("baseUrl: `${authServiceOrigin}/api`");
    expect(nextConfig).toContain('source: "/auth/v1/workspaces"');
    expect(nextConfig).toContain(
      'destination: "/api/internal/auth/workspaces"',
    );
    expect(workspaceProxy).toContain("AUTH_SERVICE_API_KEY");
    expect(workspaceProxy).toContain('headers["x-auth-service-key"] = apiKey');
    expect(workspaceProxy).toContain(
      "authorization = request.headers.authorization",
    );
  });
});

describe("Auth Service client authorization", () => {
  it("keeps an explicit Authorization header instead of the user token provider", async () => {
    vi.stubGlobal("window", { __AUTH_SERVICE_BASE_URL__: "http://web.test" });
    const fetchMock = vi.fn(async (_input: Request | string) =>
      Response.json({
        access_token: "t",
        audience: "https://a.registry.example",
        expires_in: 600,
        workspace_id: "ws-a",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const { issueRegistryToken, setAuthServiceAccessTokenProvider } =
      await import("./auth-service-client");
    setAuthServiceAccessTokenProvider(async () => "provider-token");

    await issueRegistryToken("ws-a", "explicit-token");

    const request = fetchMock.mock.calls[0]?.[0];
    if (!(request instanceof Request)) throw new Error("expected a Request");
    expect(request.headers.get("authorization")).toBe("Bearer explicit-token");
  }, 60_000);
});
