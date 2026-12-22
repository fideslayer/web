import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { I18nProvider } from "../../../i18n";
import NotApplicableClient from "../../../../app/systems/[systemId]/not-applicable/NotApplicableClient";

vi.mock("next/navigation", () => ({
  useParams: () => ({ systemId: "sys-1" }),
  useSearchParams: () =>
    new URLSearchParams(`repository=acme/web&pr=12&sha=${"a".repeat(40)}`),
}));
vi.mock("../../AppHeader/AppHeader", () => ({ AppHeader: () => null }));
vi.mock("../../../registry/registry-access", async (importActual) => ({
  ...(await importActual<typeof import("../../../registry/registry-access")>()),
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

/** Answers the repository list and the not-applicable record with their own replies. */
function answer(
  list: () => Promise<Response>,
  record: () => Promise<Response>,
) {
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) =>
      url.includes("/github-repositories") ? list() : record(),
    ),
  );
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
      <I18nProvider initialLocale="en">
        <NotApplicableClient />
      </I18nProvider>
    </QueryClientProvider>,
  );
  return container;
}

test("shows the registry error when the record request returns 500", async () => {
  answer(
    async () => json(200, []),
    async () => json(500, { error: "down" }),
  );
  const container = renderPage();
  await vi.waitFor(() =>
    expect(container.textContent).toContain("could not be loaded"),
  );
  expect(container.textContent).not.toContain("No not-applicable record");
});

test("shows the registry error when the record request gets no response", async () => {
  answer(
    async () => json(200, []),
    async () => {
      throw new TypeError("Failed to fetch");
    },
  );
  const container = renderPage();
  await vi.waitFor(() =>
    expect(container.textContent).toContain("could not be loaded"),
  );
  expect(container.textContent).not.toContain("No not-applicable record");
});

test("sends no record request when the list failed, and shows the registry error", async () => {
  const record = vi.fn(async () =>
    json(200, {
      pr_number: 12,
      head_sha: "b".repeat(40),
      reason: "Only the record reason.",
    }),
  );
  answer(async () => json(500, { error: "down" }), record);
  const container = renderPage();
  await vi.waitFor(() =>
    expect(container.textContent).toContain("could not be loaded"),
  );
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(record).not.toHaveBeenCalled();
  expect(container.textContent).not.toContain("Only the record reason");
});

test("keeps the missing text when the record request returns 404", async () => {
  answer(
    async () => json(200, []),
    async () => json(404, { error: "none", reason: "other" }),
  );
  const container = renderPage();
  await vi.waitFor(() =>
    expect(container.textContent).toContain("No not-applicable record"),
  );
  expect(container.textContent).not.toContain("could not be loaded");
});
