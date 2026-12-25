import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The analytics SDK needs a real browser window; the mint-failure event is checked elsewhere.
vi.mock("../product-analytics/product-analytics", () => ({
  captureProductAnalyticsEvent: vi.fn(),
}));
vi.hoisted(() =>
  vi.stubGlobal("window", { __AUTH_SERVICE_BASE_URL__: "https://auth.test" }),
);
import { setAccessTokenProvider } from "../api-client/apiClient";
import { workflowApi } from "./apiWorkflows";
import {
  getRegistryAccess,
  setActiveRegistryWorkspace,
} from "../registry/registry-access";

// Warm the scoped-token cache so each test counts only its registry calls.
beforeEach(async () => {
  setAccessTokenProvider(async () => "user-token");
  setActiveRegistryWorkspace("ws-test");
  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>().mockResolvedValue(
      Response.json({
        access_token: "scoped-token",
        audience: "http://registry.test",
        expires_in: 600,
        workspace_id: "ws-test",
      }),
    ),
  );
  await getRegistryAccess();
  vi.unstubAllGlobals();
});

describe("workflow version API", () => {
  afterEach(() => {
    setAccessTokenProvider(null);
    setActiveRegistryWorkspace(null);
    vi.unstubAllGlobals();
  });

  it("creates and lists immutable Flow and Report versions through Registry", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ id: "flow-version-2", created_at: "now" }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ id: "report-version-2", created_at: "now" }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([{ id: "report-version-1", created_at: "before" }]),
        ),
      );
    vi.stubGlobal("fetch", fetchMock);

    await expect(workflowApi.createFlowVersion("flow / one")).resolves.toEqual({
      id: "flow-version-2",
      created_at: "now",
    });
    await expect(
      workflowApi.createReportVersion("report / one"),
    ).resolves.toEqual({
      id: "report-version-2",
      created_at: "now",
    });
    await expect(
      workflowApi.listReportVersions("report / one"),
    ).resolves.toEqual([{ id: "report-version-1", created_at: "before" }]);

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "http://registry.test/api/v1/flows/flow%20%2F%20one/versions",
      expect.objectContaining({ method: "POST" }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "http://registry.test/api/v1/reports/report%20%2F%20one/versions",
      expect.objectContaining({ method: "POST" }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      "http://registry.test/api/v1/reports/report%20%2F%20one/versions",
      expect.not.objectContaining({ method: "POST" }),
    );
  });
});
