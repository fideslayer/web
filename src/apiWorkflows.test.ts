import { afterEach, describe, expect, it, vi } from "vitest";
import { setAccessTokenProvider } from "./apiClient";
import { workflowApi } from "./apiWorkflows";

describe("workflow version API", () => {
  afterEach(() => {
    setAccessTokenProvider(null);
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
          JSON.stringify([{ id: "flow-version-1", created_at: "before" }]),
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
    await expect(workflowApi.listFlowVersions("flow / one")).resolves.toEqual([
      { id: "flow-version-1", created_at: "before" },
    ]);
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
      "/api/v1/flows/flow%20%2F%20one/versions",
      expect.objectContaining({ method: "POST" }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/v1/flows/flow%20%2F%20one/versions",
      expect.not.objectContaining({ method: "POST" }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      "/api/v1/reports/report%20%2F%20one/versions",
      expect.objectContaining({ method: "POST" }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      4,
      "/api/v1/reports/report%20%2F%20one/versions",
      expect.not.objectContaining({ method: "POST" }),
    );
  });
});
