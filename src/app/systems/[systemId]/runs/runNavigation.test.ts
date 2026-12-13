import { describe, expect, it } from "vitest";
import {
  systemFlowPath,
  systemRunDetailPath,
  systemRunHistoryPath,
  systemRunHistoryReturnPath,
  systemNewRunPath,
  systemRunsPath,
} from "./runNavigation";

describe("System Run navigation", () => {
  it("preserves the workspace when navigating to a System Run", () => {
    expect(systemRunDetailPath("acme & co", "payments/api", "run?1")).toBe(
      "/workspace/acme%20%26%20co/systems/payments%2Fapi/runs/run%3F1",
    );
  });

  it("uses the unscoped System Run route without a workspace", () => {
    expect(systemRunDetailPath(undefined, "payments/api", "run?1")).toBe(
      "/systems/payments%2Fapi/runs/run%3F1",
    );
    expect(systemRunsPath(undefined, "payments/api")).toBe(
      "/systems/payments%2Fapi/runs",
    );
  });

  it("links Configure run to the real run setup route without a workspace", () => {
    expect(systemNewRunPath(undefined, "system-1")).toBe(
      "/runs/new?system=system-1",
    );
  });

  it("preserves the workspace when returning to System Runs", () => {
    expect(systemRunsPath("acme & co", "payments/api")).toBe(
      "/workspace/acme%20%26%20co/systems/payments%2Fapi/runs",
    );
    expect(systemNewRunPath("acme & co", "payments/api")).toBe(
      "/workspace/acme%20%26%20co/systems/payments%2Fapi/runs/new",
    );
  });

  it("keeps UUID Workspace context across System Run navigation", () => {
    const workspaceId = "workspace/north";
    const systemId = "payments/api";

    expect(systemRunsPath(undefined, systemId, workspaceId)).toBe(
      "/workspaces/workspace%2Fnorth/systems/payments%2Fapi/runs",
    );
    expect(systemRunHistoryPath(undefined, systemId, workspaceId)).toBe(
      "/workspaces/workspace%2Fnorth/systems/payments%2Fapi/runs/history",
    );
    expect(systemNewRunPath(undefined, systemId, workspaceId)).toBe(
      "/workspaces/workspace%2Fnorth/systems/payments%2Fapi/runs/new",
    );
    expect(
      systemRunDetailPath(undefined, systemId, "run?1", undefined, workspaceId),
    ).toBe("/workspaces/workspace%2Fnorth/systems/payments%2Fapi/runs/run%3F1");
    expect(systemFlowPath(undefined, "flow?1", workspaceId, systemId)).toBe(
      "/workspaces/workspace%2Fnorth/systems/payments%2Fapi/flows/flow%3F1",
    );
  });

  it("preserves the workspace when opening a Flow from System Runs", () => {
    expect(systemFlowPath("acme & co", "flow?1")).toBe(
      "/acme%20%26%20co/flows/flow%3F1",
    );
    expect(systemFlowPath(undefined, "flow?1")).toBe("/flows/flow%3F1");
  });

  it("returns to the filtered System Run history after opening a Run", () => {
    const historyPath =
      "/workspace/acme/systems/payments/runs/history?environment=staging&page=2";

    expect(systemRunDetailPath("acme", "payments", "run-1", historyPath)).toBe(
      "/workspace/acme/systems/payments/runs/run-1?returnTo=%2Fworkspace%2Facme%2Fsystems%2Fpayments%2Fruns%2Fhistory%3Fenvironment%3Dstaging%26page%3D2",
    );
    expect(
      systemRunHistoryReturnPath(
        historyPath,
        "/workspace/acme/systems/payments/runs",
      ),
    ).toBe(historyPath);
  });

  it("rejects unsafe Run return paths", () => {
    expect(
      systemRunHistoryReturnPath(
        "https://example.com",
        "/systems/payments/runs",
      ),
    ).toBe("/systems/payments/runs");
  });

  it("accepts UUID Workspace Run history as a return location", () => {
    const historyPath =
      "/workspaces/workspace%2Fnorth/systems/payments/runs/history?page=2";

    expect(
      systemRunHistoryReturnPath(historyPath, "/systems/payments/runs"),
    ).toBe(historyPath);
  });
});
