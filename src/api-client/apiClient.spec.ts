import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.stubGlobal("window", { __AUTH_SERVICE_BASE_URL__: "https://auth.test" });
});

afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});
// Mints answer with a token of their workspace. Registry calls are answered by onCall, which may switch workspace first.
function fakeAuthAndRegistry(
  onCall: (url: string, call: number) => Response | Promise<Response>,
  onMint?: (mint: number) => void,
) {
  let mints = 0;
  const calls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: Request | string) => {
      const url = typeof input === "string" ? input : input.url;
      const mint = /\/workspaces\/(ws-[ab])\/registry-token/.exec(url);
      if (mint) {
        mints += 1;
        onMint?.(mints);
        return Response.json({
          access_token: `token-${mint[1]}-${mints}`,
          audience: `https://registry-${mint[1]}.example`,
          expires_in: 600,
          workspace_id: mint[1],
        });
      }
      calls.push(url);
      return onCall(url, calls.length);
    }),
  );
  return { calls, mints: () => mints };
}

describe("requestApi after a rejected token", () => {
  it("mints a new scoped token and retries once after a 401", async () => {
    const fake = fakeAuthAndRegistry((_url, call) =>
      call === 1 ? new Response(null, { status: 401 }) : Response.json([]),
    );
    const { requestApi, setAccessTokenProvider } = await import("./apiClient");
    const { setActiveRegistryWorkspace } =
      await import("../registry/registry-access");

    setAccessTokenProvider(async () => "user-token");
    setActiveRegistryWorkspace("ws-a");
    await expect(requestApi("/systems")).resolves.toEqual([]);

    expect(fake.mints()).toBe(2);
    expect(fake.calls).toHaveLength(2);
  });

  it("does not retry a second 401", async () => {
    const fake = fakeAuthAndRegistry((_url, call) =>
      call <= 5 ? new Response(null, { status: 401 }) : Response.json([]),
    );
    const { requestApi, setAccessTokenProvider } = await import("./apiClient");
    const { setActiveRegistryWorkspace } =
      await import("../registry/registry-access");

    setAccessTokenProvider(async () => "user-token");
    setActiveRegistryWorkspace("ws-a");
    await expect(requestApi("/systems")).rejects.toHaveProperty("status", 401);

    expect(fake.mints()).toBe(2);
    expect(fake.calls).toHaveLength(2);
  });

  it("reports the original 401 when a new token cannot be minted", async () => {
    const fake = fakeAuthAndRegistry(() => new Response(null, { status: 401 }));
    const { requestApi, setAccessTokenProvider, ApiError } =
      await import("./apiClient");
    const { setActiveRegistryWorkspace } =
      await import("../registry/registry-access");

    // The user signs out before the retry: the first mint works, the second has no user token.
    setAccessTokenProvider(
      vi
        .fn<() => Promise<string | null>>()
        .mockResolvedValueOnce("user-token")
        .mockResolvedValue(null),
    );
    setActiveRegistryWorkspace("ws-a");
    const error = await requestApi("/systems").catch(
      (caught: unknown) => caught,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toHaveProperty("status", 401);
    expect(fake.calls).toHaveLength(1);
  });

  it("does not retry in a new workspace after a switch, and keeps the new workspace's token", async () => {
    const {
      setActiveRegistryWorkspace,
      getRegistryAccess,
      currentRegistryAccess,
    } = await import("../registry/registry-access");
    const fake = fakeAuthAndRegistry(async () => {
      // The switch happens while the request is in flight. Workspace B gets its token before the 401 arrives.
      setActiveRegistryWorkspace("ws-b");
      await getRegistryAccess();
      return new Response(null, { status: 401 });
    });
    const { requestApi, setAccessTokenProvider, ApiError } =
      await import("./apiClient");

    setAccessTokenProvider(async () => "user-token");
    setActiveRegistryWorkspace("ws-a");
    const error = await requestApi("/systems", { method: "POST" }).catch(
      (caught: unknown) => caught,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toHaveProperty("status", 401);
    expect(fake.calls).toHaveLength(1);
    expect(fake.calls[0]).toContain("https://registry-ws-a.example");
    expect(currentRegistryAccess()?.token).toMatch(/^token-ws-b-/);
  });

  it("does not retry when the workspace switches during the new token mint", async () => {
    const { setActiveRegistryWorkspace } =
      await import("../registry/registry-access");
    // The switch happens while the retry's token is minted for workspace A.
    const fake = fakeAuthAndRegistry(
      () => new Response(null, { status: 401 }),
      (mint) => {
        if (mint === 2) setActiveRegistryWorkspace("ws-b");
      },
    );
    const { requestApi, setAccessTokenProvider, ApiError } =
      await import("./apiClient");

    setAccessTokenProvider(async () => "user-token");
    setActiveRegistryWorkspace("ws-a");
    const error = await requestApi("/systems").catch(
      (caught: unknown) => caught,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toHaveProperty("status", 401);
    expect(fake.mints()).toBe(2);
    expect(fake.calls).toHaveLength(1);
    expect(fake.calls[0]).toContain("https://registry-ws-a.example");
  });
});
