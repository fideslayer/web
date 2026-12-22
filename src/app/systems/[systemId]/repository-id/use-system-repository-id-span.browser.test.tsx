import { trace } from "@opentelemetry/api";
import { WebTracerProvider } from "@opentelemetry/sdk-trace-web";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { useRepositoryId } from "./use-system-repository-id";

const ended: { name: string; attributes: Record<string, unknown> }[] = [];
let search = "";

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

function Probe() {
  useRepositoryId("sys-1");
  return null;
}

let root: ReturnType<typeof createRoot>;
let container: HTMLDivElement;
beforeEach(() => {
  ended.length = 0;
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  search = "repository=acme/web";
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  trace.setGlobalTracerProvider(
    new WebTracerProvider({
      spanProcessors: [
        {
          onStart: () => undefined,
          onEnd: (span) => ended.push(span),
          forceFlush: () => Promise.resolve(),
          shutdown: () => Promise.resolve(),
        },
      ],
    }),
  );
});
afterEach(() => {
  trace.disable();
  root.unmount();
  container.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mount() {
  const client = new QueryClient({
    defaultOptions: { queries: { retryDelay: 0 } },
  });
  root.render(
    <QueryClientProvider client={client}>
      <Probe />
    </QueryClientProvider>,
  );
}

test("tags the list failure span with the method and route template", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("{}", { status: 500 })),
  );
  mount();
  await vi.waitFor(() => expect(console.error).toHaveBeenCalled());
  const span = ended.find(
    (item) => item.name === "system.repositories.list_failed",
  );
  expect(span?.attributes).toMatchObject({
    "http.request.method": "GET",
    "url.template": "/systems/{system_id}/github-repositories",
    "http.response.status_code": 500,
  });
});

test("logs with cause network when the list gets no response", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    }),
  );
  mount();
  await vi.waitFor(() => expect(console.error).toHaveBeenCalled());
  expect(console.error).toHaveBeenCalledWith(
    "System repository list failed",
    expect.objectContaining({ status: null, cause: "network" }),
  );
});
