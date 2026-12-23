import { MantineProvider } from "@mantine/core";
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

const mounted: {
  root: ReturnType<typeof createRoot>;
  container: HTMLElement;
}[] = [];

afterEach(() => {
  for (const { root, container } of mounted.splice(0)) {
    root.unmount();
    container.remove();
  }
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function renderPage() {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  mounted.push({ root, container });
  root.render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } })
      }
    >
      <MantineProvider>
        <I18nProvider initialLocale="en">
          <NotApplicableClient />
        </I18nProvider>
      </MantineProvider>
    </QueryClientProvider>,
  );
  return container;
}

test("after a failed list, sends the record request without repository_id and shows the list notice", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const fetchMock = vi.fn(async (_url: string) => json(500, { error: "down" }));
  vi.stubGlobal("fetch", fetchMock);
  const container = renderPage();
  await vi.waitFor(() =>
    expect(container.textContent).toContain(
      "could not read the repository list",
    ),
  );
  const recordUrls = fetchMock.mock.calls
    .map(([url]) => String(url))
    .filter((url) => !url.includes("/github-repositories"));
  expect(recordUrls.length).toBeGreaterThan(0);
  for (const url of recordUrls) {
    expect(url).not.toContain("repository_id");
  }
});
