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

describe("requestApi when a retry cannot mint", () => {
  it("logs one fixed line and keeps the 401 when a new token cannot be minted", async () => {
    const error = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    const fake = fakeAuthAndRegistry(() => new Response(null, { status: 401 }));
    const { requestApi, setAccessTokenProvider } = await import("./apiClient");
    const { setActiveRegistryWorkspace } =
      await import("../registry/registry-access");

    let calls = 0;
    setAccessTokenProvider(async () => {
      calls += 1;
      if (calls > 1) throw new Error("provider secret text");
      return "user-token";
    });
    setActiveRegistryWorkspace("ws-a");
    await expect(requestApi("/systems")).rejects.toHaveProperty("status", 401);

    expect(fake.mints()).toBe(1);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith("Registry token mint after 401 failed", {
      failure: "mint",
      status: 401,
      traceId: expect.any(String),
      spanId: expect.any(String),
      serverTraceId: null,
    });
    expect(JSON.stringify(error.mock.calls)).not.toContain(
      "provider secret text",
    );
    error.mockRestore();
  });

  it("logs nothing when the user signs out before the retry", async () => {
    const error = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    fakeAuthAndRegistry(() => new Response(null, { status: 401 }));
    const { requestApi, setAccessTokenProvider } = await import("./apiClient");
    const { setActiveRegistryWorkspace } =
      await import("../registry/registry-access");

    let calls = 0;
    setAccessTokenProvider(async () => {
      calls += 1;
      return calls > 1 ? null : "user-token";
    });
    setActiveRegistryWorkspace("ws-a");
    await expect(requestApi("/systems")).rejects.toHaveProperty("status", 401);

    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
