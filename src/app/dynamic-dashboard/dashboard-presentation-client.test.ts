import { afterEach, expect, test, vi } from "vitest";
import {
  dismissDashboardPresentation,
  fetchDashboardPresentation,
  showDashboardPresentation,
} from "./dashboard-presentation-client";
const view = {
  version: 1,
  id: "picker-1",
  type: "systems-picker",
  workspaceId: "ws-1",
};
afterEach(() => vi.unstubAllGlobals());
function response(body: unknown, status = 200) {
  vi.stubGlobal("window", {
    location: { href: "https://web.example.test/assistant" },
  });
  const fetcher = vi.fn(async () => Response.json(body, { status }));
  vi.stubGlobal("fetch", fetcher);
  return fetcher;
}
test("dismiss validates an exact durable receipt and encodes the thread", async () => {
  const fetcher = response({
    dashboardPresentation: null,
    acknowledgedPresentationId: "picker-1",
  });
  await expect(
    dismissDashboardPresentation("/api/copilotkit", "thread/1", "picker-1", {}),
  ).resolves.toBeNull();
  expect(fetcher).toHaveBeenCalledWith(
    new URL(
      "https://web.example.test/api/copilotkit/threads/thread%2F1/dashboard-presentation/dismiss",
    ),
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ presentationId: "picker-1" }),
    }),
  );
});
test.each([
  {},
  { dashboardPresentation: null },
  { dashboardPresentation: null, acknowledgedPresentationId: "other" },
  {
    dashboardPresentation: { invalid: true },
    acknowledgedPresentationId: "picker-1",
  },
])("rejects an invalid receipt: %j", async (body) => {
  response(body);
  await expect(
    dismissDashboardPresentation("/api/copilotkit", "t", "picker-1", {}),
  ).rejects.toThrow();
});
test("returns the newer view when an old instance is dismissed", async () => {
  response({ dashboardPresentation: view, acknowledgedPresentationId: "old" });
  await expect(
    dismissDashboardPresentation("/api/copilotkit", "t", "old", {}),
  ).resolves.toEqual(view);
});
test("read and show are explicit authenticated requests, not agent messages", async () => {
  const fetcher = response({ dashboardPresentation: view });
  expect(
    await fetchDashboardPresentation("/api/copilotkit", "t", {
      Authorization: "Bearer fixture",
    }),
  ).toEqual(view);
  expect(
    await showDashboardPresentation("/api/copilotkit", "t", "ws-1", {}),
  ).toEqual(view);
  expect(fetcher.mock.calls[1]).toEqual([
    expect.any(URL),
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ workspaceId: "ws-1" }),
    }),
  ]);
});
test.each([400, 401, 404, 409, 503])(
  "never treats HTTP%s as saved",
  async (status) => {
    response({}, status);
    await expect(
      dismissDashboardPresentation("/api/copilotkit", "t", "picker-1", {}),
    ).rejects.toThrow();
  },
);
