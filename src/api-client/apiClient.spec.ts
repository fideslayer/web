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
    expect(error).toHaveProperty("status", 401);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not retry in a new workspace after a switch, and keeps the new workspace's token", async () => {
    const registryCalls: string[] = [];
    const {
      setActiveRegistryWorkspace,
      getRegistryAccess,
      currentRegistryAccess,
    } = await import("../registry/registry-access");
    const fetchMock = vi.fn(async (input: Request | string) => {
      const url = typeof input === "string" ? input : input.url;
      const mint = /\/workspaces\/(ws-[ab])\/registry-token/.exec(url);
      if (mint) {
        const workspace = mint[1];
        return Response.json({
          access_token: `token-${workspace}`,
          audience: `https://registry-${workspace}.example`,
          expires_in: 600,
          workspace_id: workspace,
        });
      }
      registryCalls.push(url);
      if (registryCalls.length === 1) {
        // The switch happens while the POST is in flight. Workspace B gets its own token before the 401 arrives.
        setActiveRegistryWorkspace("ws-b");
        await getRegistryAccess();
        return new Response(null, { status: 401 });
      }
      return Response.json([]);
    });
    vi.stubGlobal("fetch", fetchMock);
    const { requestApi, setAccessTokenProvider, ApiError } =
      await import("./apiClient");

    setAccessTokenProvider(async () => "user-token");
    setActiveRegistryWorkspace("ws-a");
    const error = await requestApi("/systems", { method: "POST" }).catch(
      (caught: unknown) => caught,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toHaveProperty("status", 401);
    expect(registryCalls).toHaveLength(1);
    expect(registryCalls[0]).toContain("https://registry-ws-a.example");
    expect(currentRegistryAccess()?.token).toBe("token-ws-b");
  });
});
