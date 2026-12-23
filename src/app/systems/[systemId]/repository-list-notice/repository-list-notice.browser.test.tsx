import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { I18nProvider } from "../../../../i18n";
import { RepositoryListNotice } from "./repository-list-notice";

const search = "repository=acme/web&sha=" + "a".repeat(40);

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(search),
}));
vi.mock("../../../../registry/registry-access", async (importActual) => ({
  ...(await importActual<
    typeof import("../../../../registry/registry-access")
  >()),
  getRegistryAccess: () =>
    Promise.resolve({ baseUrl: "https://registry.test", token: null }),
}));

const linked = [{ repository_id: "1", repository: "acme/web" }];

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mountNotice(status: number, body: unknown = linked) {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify(body), { status })),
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
      <MantineProvider>
        <I18nProvider initialLocale="en">
          <RepositoryListNotice systemId="sys-1" />
        </I18nProvider>
      </MantineProvider>
    </QueryClientProvider>,
  );
  return { container, root };
}

test.each([
  [500, [], "could not read the repository list: our server hit an error."],
  [200, [], "acme/web is not linked to this System"],
])("shows the notice for HTTP %i", async (status, body, text) => {
  const { container, root } = mountNotice(status, body);
  await vi.waitFor(() => expect(container.textContent).toContain(text));
  expect(container.querySelector('[role="alert"]')).not.toBeNull();
  root.unmount();
  container.remove();
});

test("shows no notice when the repository is linked", async () => {
  const { container, root } = mountNotice(200);
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(container.querySelector('[role="alert"]')).toBeNull();
  root.unmount();
  container.remove();
});
