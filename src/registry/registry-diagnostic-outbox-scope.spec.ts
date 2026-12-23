import { beforeEach, expect, it, vi } from "vitest";

let access: { baseUrl: string; token: string; workspaceId: string } | null =
  null;
let workspace: string | null = null;
const mintListeners = new Set<() => void>();
vi.mock("./registry-access", () => ({
  activeRegistryWorkspaceId: () => workspace,
  currentRegistryAccess: () => access,
  onRegistryAccessMinted: (listener: () => void) => {
    mintListeners.add(listener);
  },
}));

const scoped = (workspaceId: string) => ({
  baseUrl: "https://registry.test",
  token: "scoped",
  workspaceId,
});

beforeEach(async () => {
  const { clearRegistryDiagnosticOutbox } =
    await import("./registry-diagnostic-outbox");
  clearRegistryDiagnosticOutbox();
  access = null;
  workspace = null;
  vi.unstubAllGlobals();
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(new Response(null, { status: 202 })),
  );
});

it("does not send an attributed event queued for another workspace", async () => {
  const { sendRegistryDiagnostic } =
    await import("./registry-diagnostic-outbox");

  workspace = "ws-a";
  sendRegistryDiagnostic(
    "/api/v1/client-auth/diagnostics/attributed",
    {},
    true,
  );
  access = scoped("ws-b");
  for (const listener of mintListeners) listener();

  expect(fetch).not.toHaveBeenCalled();
});

it("does not send an attributed event queued with no workspace selected", async () => {
  const { sendRegistryDiagnostic } =
    await import("./registry-diagnostic-outbox");

  sendRegistryDiagnostic(
    "/api/v1/client-auth/diagnostics/attributed",
    {},
    true,
  );
  access = scoped("ws-a");
  for (const listener of mintListeners) listener();

  expect(fetch).not.toHaveBeenCalled();
});

it("sends an attributed event once a token for its workspace is minted", async () => {
  const { sendRegistryDiagnostic } =
    await import("./registry-diagnostic-outbox");

  workspace = "ws-a";
  sendRegistryDiagnostic(
    "/api/v1/client-auth/diagnostics/attributed",
    {},
    true,
  );
  access = scoped("ws-a");
  for (const listener of mintListeners) listener();

  expect(fetch).toHaveBeenCalledOnce();
});

it("still sends a credential-free diagnostic queued for another workspace", async () => {
  const { sendRegistryDiagnostic } =
    await import("./registry-diagnostic-outbox");

  workspace = "ws-a";
  sendRegistryDiagnostic("/api/v1/client-auth/diagnostics", {});
  access = scoped("ws-b");
  for (const listener of mintListeners) listener();

  expect(fetch).toHaveBeenCalledOnce();
});

it("never posts to a relative URL when the access has no registry origin", async () => {
  const { sendRegistryDiagnostic } =
    await import("./registry-diagnostic-outbox");

  access = { baseUrl: "", token: "scoped", workspaceId: "ws-a" };
  sendRegistryDiagnostic("/api/v1/client-auth/diagnostics", {});

  await Promise.resolve();
  expect(fetch).not.toHaveBeenCalled();
});
