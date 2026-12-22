import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { I18nProvider } from "../../../../i18n";
import NotApplicableClient from "../../../../../app/systems/[systemId]/not-applicable/NotApplicableClient";

vi.mock("next/navigation", () => ({
  useParams: () => ({ systemId: "sys-1" }),
  useSearchParams: () =>
    new URLSearchParams(`repository=acme/web&pr=12&sha=${"a".repeat(40)}`),
}));
vi.mock("../../../AppHeader/AppHeader", () => ({ AppHeader: () => null }));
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

test("shows the registry error, not the missing text, when the list and the record both fail", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("{}", { status: 500 })),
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
        <NotApplicableClient />
      </I18nProvider>
    </QueryClientProvider>,
  );
  await vi.waitFor(() =>
    expect(container.textContent).toContain("could not be loaded"),
  );
  expect(container.textContent).not.toContain("No not-applicable record");
  root.unmount();
  container.remove();
});
