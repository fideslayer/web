import { afterEach, expect, test, vi } from "vitest";
import { fetchWriteGrants } from "../write-approval/write-approval";

afterEach(() => vi.unstubAllGlobals());

test.each([
  [
    "/api/copilotkit",
    "https://web.example.test/api/copilotkit/threads/thread%2F1/write-approvals",
  ],
  [
    "https://runtime.example.test/api/copilotkit",
    "https://runtime.example.test/api/copilotkit/threads/thread%2F1/write-approvals",
  ],
  [
    "https://runtime.example.test/api/copilotkit/",
    "https://runtime.example.test/api/copilotkit/threads/thread%2F1/write-approvals",
  ],
])("preserves the runtime proxy prefix: %s", async (runtime, expected) => {
  vi.stubGlobal("window", {
    location: { href: "https://web.example.test/assistant" },
  });
  const fetcher = vi.fn(async () => Response.json({ alwaysApprovedTools: [] }));
  vi.stubGlobal("fetch", fetcher);
  await fetchWriteGrants(
    runtime,
    "thread/1",
    { Authorization: "Bearer fixture" },
    "GET",
  );
  expect(fetcher).toHaveBeenCalledWith(
    new URL(expected),
    expect.objectContaining({
      method: "GET",
      headers: { Authorization: "Bearer fixture" },
    }),
  );
});

test.each([401, 403, 500])(
  "does not hide permission or server errors (%s)",
  async (status) => {
    vi.stubGlobal("window", {
      location: { href: "https://web.example.test/assistant" },
    });
    vi.stubGlobal("fetch", async () => new Response(null, { status }));
    await expect(
      fetchWriteGrants("/api/copilotkit", "thread", {}, "GET"),
    ).rejects.toThrow();
  },
);

test("authorized fresh threads have no grants; missing DELETE is not success", async () => {
  vi.stubGlobal("window", {
    location: { href: "https://web.example.test/assistant" },
  });
  vi.stubGlobal("fetch", async () => new Response(null, { status: 404 }));
  await expect(
    fetchWriteGrants("/api/copilotkit", "thread", {}, "GET"),
  ).resolves.toEqual({ alwaysApprovedTools: [] });
  await expect(
    fetchWriteGrants("/api/copilotkit", "thread", {}, "DELETE"),
  ).rejects.toThrow();
});
