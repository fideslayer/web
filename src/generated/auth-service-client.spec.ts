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
      new URL("../server/auth-service-workspaces-proxy.ts", import.meta.url),
      "utf8",
    );

    expect(source).toContain("baseUrl: `${authServiceBaseUrl}/auth`");
    expect(source).not.toContain("baseUrl: `${authServiceBaseUrl}/api`");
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
