import { afterEach, describe, expect, it, vi } from "vitest";
import { setAccessTokenProvider } from "./apiClient";
import { workflowApi } from "./apiWorkflows";

describe("workflow version API", () => {
  afterEach(() => {
    setAccessTokenProvider(null);
    vi.unstubAllGlobals();
  });

  it("creates immutable Flow and Report versions through Registry", async () => {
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

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "/api/v1/flows/flow%20%2F%20one/versions",
      expect.objectContaining({ method: "POST" }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/v1/reports/report%20%2F%20one/versions",
      expect.objectContaining({ method: "POST" }),
    );
  });
});
