import { afterEach, describe, expect, it, vi } from "vitest";
import { requestApi } from "../../api-client/apiClient";
import { queryClient } from "./queryClient";

vi.mock("../../registry/registry-access", () => ({
  getRegistryAccess: async () => ({ baseUrl: "https://registry.test" }),
  setRegistryUserTokenProvider: () => {},
}));

function mutate(mutationFn: () => Promise<unknown>) {
  return queryClient
    .getMutationCache()
    .build(queryClient, { mutationFn, onError: () => {} })
    .execute(undefined);
}

async function logsOfFailedPost(body: string) {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", async () => new Response(body, { status: 409 }));
  await expect(
    mutate(() => requestApi("/runs", { method: "POST" })),
  ).rejects.toThrow();
  return log.mock.calls;
}

afterEach(() => {
  queryClient.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("failed mutation log", () => {
  it("logs once with the server's trace id", async () => {
    const calls = await logsOfFailedPost(
      JSON.stringify({ error: "already decided", trace_id: "abc123" }),
    );
    expect(calls).toStrictEqual([
      [
        "mutation failed",
        {
          name: "ApiError",
          message: "already decided",
          status: 409,
          trace_id: "abc123",
        },
      ],
    ]);
  });

  it.each(['{"error":"no"}', "not json", "null", ""])(
    "has no trace id for the body %j",
    async (body) => {
      const calls = await logsOfFailedPost(body);
      expect(calls).toHaveLength(1);
      expect(calls[0]?.[1]).toHaveProperty("trace_id", undefined);
    },
  );

  it("logs a failure that got no answer, without a status", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(
      mutate(() => Promise.reject(new TypeError("Failed to fetch"))),
    ).rejects.toThrow();
    expect(log.mock.calls).toStrictEqual([
      [
        "mutation failed",
        {
          name: "TypeError",
          message: "Failed to fetch",
          status: undefined,
          trace_id: undefined,
        },
      ],
    ]);
  });
});
