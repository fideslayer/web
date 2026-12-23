import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.stubGlobal("window", { __AUTH_SERVICE_BASE_URL__: "https://auth.test" });
});

afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

describe("requestApi after a rejected token", () => {
  it("mints a new scoped token and retries once after a 401", async () => {
    let mints = 0;
    const fetchMock = vi.fn(
      async (input: Request | string, init?: RequestInit) => {
        const url = typeof input === "string" ? input : input.url;
        if (url.includes("/registry-token")) {
          mints += 1;
          return Response.json({
            access_token: `scoped-${mints}`,
            audience: "https://registry.customer.example",
            expires_in: 600,
            workspace_id: "ws-1",
          });
        }
        const authorization = new Headers(init?.headers).get("authorization");
        if (authorization !== "Bearer scoped-2") {
          return new Response(null, { status: 401 });
        }
        return Response.json([]);
      },
    );
    vi.stubGlobal("fetch", fetchMock);
    const { requestApi, setAccessTokenProvider } = await import("./apiClient");
    const { setActiveRegistryWorkspace } =
      await import("../registry/registry-access");

    setAccessTokenProvider(async () => "user-token");
    setActiveRegistryWorkspace("ws-1");
    await expect(requestApi("/systems")).resolves.toEqual([]);

    expect(mints).toBe(2);
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("reports the original 401 when a new token cannot be minted", async () => {
    const fetchMock = vi.fn(
      async (input: Request | string, init?: RequestInit) => {
        const url = typeof input === "string" ? input : input.url;
        if (url.includes("/registry-token")) {
          return Response.json({
            access_token: "scoped-1",
            audience: "https://registry.customer.example",
            expires_in: 600,
            workspace_id: "ws-1",
          });
        }
        return new Response(JSON.stringify({ error: "revoked" }), {
          status: 401,
        });
      },
    );
    vi.stubGlobal("fetch", fetchMock);
    const { requestApi, setAccessTokenProvider, ApiError } =
      await import("./apiClient");
    const { setActiveRegistryWorkspace } =
      await import("../registry/registry-access");

    // The user signs out before the retry: the first mint works, the second has no user token.
    const provider = vi
      .fn<() => Promise<string | null>>()
      .mockResolvedValueOnce("user-token")
      .mockResolvedValue(null);
    setAccessTokenProvider(provider);
    setActiveRegistryWorkspace("ws-1");

    const error = await requestApi("/systems").catch(
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(ApiError);
    expect((error as InstanceType<typeof ApiError>).status).toBe(401);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
