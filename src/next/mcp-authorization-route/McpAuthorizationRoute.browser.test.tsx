import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { I18nProvider } from "../../i18n";
import McpAuthorizationRoute from "./McpAuthorizationRoute";

const { requestApi } = vi.hoisted(() => ({
  requestApi: vi.fn(async () => [
    { id: "1", name: "Mobile API", workspace_id: "ws-1" },
    { id: "2", name: "Billing", workspace_id: "ws-2" },
  ]),
}));

vi.mock("../../api-client/apiClient", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../api-client/apiClient")>()),
  requestApi,
}));
vi.mock("../../app/queries/workspaces/useWorkspacesQuery", () => ({
  useWorkspacesQuery: () => ({
    data: [
      { id: "ws-1", name: "Acme" },
      { id: "ws-2", name: "Globex" },
    ],
    isError: false,
  }),
}));
vi.mock("../../auth/session/auth-session-context", () => ({
  useAuthSession: () => null,
}));
vi.mock("../ClientProviders", () => ({
  ClientProviders: ({ children }: { children: ReactNode }) => children,
}));
// The page has its own tests; here only what the route hands it matters.
vi.mock("../../components/McpAuthorizationPage/McpAuthorizationPage", () => ({
  McpAuthorizationPage: (p: {
    workspaces: string;
    workspaceScopes: unknown;
    onRetry: () => void;
  }) => (
    <pre title={p.workspaces} onClick={p.onRetry}>
      {JSON.stringify(p.workspaceScopes)}
    </pre>
  ),
}));

test("retries a failed systems request and hands them over by workspace", async () => {
  requestApi.mockRejectedValueOnce(new Error("down"));
  const client = new QueryClient();
  client.setDefaultOptions({ queries: { retry: false } });
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);

  root.render(
    <QueryClientProvider client={client}>
      <I18nProvider>
        <McpAuthorizationRoute />
      </I18nProvider>
    </QueryClientProvider>,
  );

  await expect.poll(() => container.querySelector("pre")?.title).toBe("error");
  container.querySelector("pre")?.click();
  await expect
    .poll(() => container.textContent)
    .toBe(
      JSON.stringify([
        { id: "ws-1", name: "Acme", systems: ["Mobile API"] },
        { id: "ws-2", name: "Globex", systems: ["Billing"] },
      ]),
    );
  expect(requestApi.mock.calls).toEqual([["/systems"], ["/systems"]]);
  root.unmount();
  container.remove();
});
