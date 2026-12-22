import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { I18nProvider } from "../../../../i18n";
import { RepositoryListNotice } from "./repository-list-notice";

const search = "repository=acme/web&sha=" + "a".repeat(40);

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(search),
}));
vi.mock("../../../../product-analytics/product-analytics", () => ({
  captureProductAnalyticsEvent: vi.fn(),
}));
vi.mock("../../../../registry/registry-access", async (importActual) => ({
  ...(await importActual<
    typeof import("../../../../registry/registry-access")
  >()),
  getRegistryAccess: () =>
    Promise.resolve({ baseUrl: "https://registry.test", token: null }),
}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mountNotice(status: number) {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("[]", { status })),
  );
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  root.render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } })
      }
    >
      <I18nProvider initialLocale="en">
        <RepositoryListNotice systemId="sys-1" />
      </I18nProvider>
    </QueryClientProvider>,
  );
  return { container, root };
}

test("shows the notice with what failed and the next step when the list fails", async () => {
  const { container, root } = mountNotice(500);
  await vi.waitFor(() =>
    expect(container.textContent).toContain(
      "The repository list could not be loaded.",
    ),
  );
  expect(container.querySelector('[role="status"]')).not.toBeNull();
  root.unmount();
  container.remove();
});

test("shows no notice when the list loads", async () => {
  const { container, root } = mountNotice(200);
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(container.textContent).toBe("");
  root.unmount();
  container.remove();
});
