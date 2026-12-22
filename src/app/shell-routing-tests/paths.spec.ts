import { describe, expect, it } from "vitest";
import { APP_PATHS, type AppPath } from "../paths";

describe("APP_PATHS", () => {
  it("encodes route parameters and query values", () => {
    expect(APP_PATHS.system("payments/api")).toBe("/systems/payments%2Fapi");
    expect(APP_PATHS.workspaceSystem("acme & co", "payments/api")).toBe(
      "/workspace/acme%20%26%20co/systems/payments%2Fapi",
    );
    expect(
      APP_PATHS.workspaceSystemRunHistory("acme & co", "payments/api"),
    ).toBe("/workspace/acme%20%26%20co/systems/payments%2Fapi/runs/history");

    expect(
      APP_PATHS.workspaceSystemEnvironments("acme & co", "payments/api"),
    ).toBe("/workspace/acme%20%26%20co/systems/payments%2Fapi/environments");
    expect(APP_PATHS.systemSettings("payments/api")).toBe(
      "/systems/payments%2Fapi/settings",
    );
    expect(APP_PATHS.systemRun("payments/api", "run?1")).toBe(
      "/systems/payments%2Fapi/runs/run%3F1",
    );
    expect(APP_PATHS.systemRunHistory("payments/api")).toBe(
      "/systems/payments%2Fapi/runs/history",
    );
    expect(
      APP_PATHS.workspaceSystemRun("acme & co", "payments/api", "run?1"),
    ).toBe("/workspace/acme%20%26%20co/systems/payments%2Fapi/runs/run%3F1");
    expect(
      APP_PATHS.workspaceSystemRunHistory("acme & co", "payments/api"),
    ).toBe("/workspace/acme%20%26%20co/systems/payments%2Fapi/runs/history");
    expect(APP_PATHS.systemCreationDone("development", "payments & api")).toBe(
      "/development/systems/new/done?systemId=payments%20%26%20api",
    );
    expect(APP_PATHS.workspaceReport("acme & co", "report/1")).toBe(
      "/acme%20%26%20co/reports/report%2F1",
    );
    expect(APP_PATHS.workspaceRuns("acme & co")).toBe("/acme%20%26%20co/runs");
    expect(APP_PATHS.workspaceNewRun("acme & co")).toBe(
      "/acme%20%26%20co/runs/new",
    );
    expect(APP_PATHS.workspaceFlow("acme & co", "flow/1")).toBe(
      "/acme%20%26%20co/flows/flow%2F1",
    );
    expect(APP_PATHS.newWorkspaceFlow("acme & co", "payments/api")).toBe(
      "/workspace/acme%20%26%20co/systems/payments%2Fapi/flow/new",
    );
  });
  it("does not expose unregistered detail routes", () => {
    expect("systemFlow" in APP_PATHS).toBe(false);
    expect("systemEnvironment" in APP_PATHS).toBe(false);
  });
});

const knownPath: AppPath = "/systems/system-id/runs/run-id";
void knownPath;

// @ts-expect-error Navigation paths must match a route declared by the app.
const missingPath: AppPath = "/not-a-route";
void missingPath;
