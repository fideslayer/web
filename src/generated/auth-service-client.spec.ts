import { readFile } from "node:fs/promises";
import { afterEach, describe, expect, it, vi } from "vitest";
afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

describe("Auth Service workspace client", () => {
  it("classifies a 401 workspace response so the app can recover authentication", async () => {
    vi.stubGlobal("window", { __API_BASE_URL__: "http://web.test" });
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
      new URL("../auth/AuthenticatedApp.tsx", import.meta.url),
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

    expect(source).toContain("baseUrl: `${apiBaseUrl}/auth`");
    expect(source).not.toContain("baseUrl: `${apiBaseUrl}/api`");

    const nginxConfig = await readFile(
      new URL("../../nginx.conf.template", import.meta.url),
      "utf8",
    );
    expect(nginxConfig).toContain(
      "location = /auth/v1/workspaces {\n        proxy_set_header X-Auth-Service-Key \"${AUTH_SERVICE_API_KEY}\";\n        proxy_pass http://auth-service:8788/v1/workspaces;",
    );
    expect(nginxConfig).toContain(
      "location ~ ^/auth/v1/workspaces/(.+)$ {\n        proxy_set_header X-Auth-Service-Key \"${AUTH_SERVICE_API_KEY}\";\n        proxy_pass http://auth-service:8788/v1/workspaces/$1;",
    );
    expect(nginxConfig).not.toContain("location /auth/");
  });
});
