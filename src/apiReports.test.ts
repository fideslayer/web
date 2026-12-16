import { afterEach, describe, expect, it, vi } from "vitest";
import { setAccessTokenProvider } from "./apiClient";
import { workflowApi } from "./api-modules/apiWorkflows";

describe("System Report CRUD API", () => {
  afterEach(() => {
    setAccessTokenProvider(null);
    vi.unstubAllGlobals();
  });

  it("creates a Report owned by an explicit System via POST /reports", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: "report-1",
          system_id: "system-1",
          name: "Release readiness",
          template: {},
          created_at: "now",
          updated_at: "now",
        }),
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await workflowApi.createReport({
      system_id: "system-1",
      name: "Release readiness",
      description: null,
      template: {},
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/v1/reports",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          system_id: "system-1",
          name: "Release readiness",
          description: null,
          template: {},
        }),
      }),
    );
  });

  it("reads and replaces a Report by id through /reports/{report_id}", async () => {
    const report = {
      id: "report-1",
      system_id: "system-1",
      name: "Release readiness",
      template: {},
      created_at: "now",
      updated_at: "now",
    };
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify(report)))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...report, name: "Renamed" })),
      );
    vi.stubGlobal("fetch", fetchMock);

    await expect(workflowApi.getReport("report-1")).resolves.toEqual(report);
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "/api/v1/reports/report-1",
      expect.not.objectContaining({ method: "POST" }),
    );

    await workflowApi.updateReport("report-1", {
      name: "Renamed",
      description: null,
      template: {},
    });
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/v1/reports/report-1",
      expect.objectContaining({ method: "PUT" }),
    );
  });

  it("soft-deletes a Report by id through DELETE /reports/{report_id}", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: "report-1",
          system_id: "system-1",
          name: "Release readiness",
          template: {},
          created_at: "now",
          updated_at: "now",
          deleted_at: "now",
        }),
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await workflowApi.deleteReport("report-1");

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/v1/reports/report-1",
      expect.objectContaining({ method: "DELETE" }),
    );
  });
});
