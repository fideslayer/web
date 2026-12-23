import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import NotApplicableClient from "../../../../../../../../app/systems/[systemId]/not-applicable/NotApplicableClient";
import { I18nProvider } from "../../../../../../../i18n";
import { useGateVerdictState } from "../run-verdict-gate";
import { StartRunsError } from "../../../../../../../telemetry/start-runs-failure";
import { useCoverageQuery, useStartMissingRuns } from "./coverage-queries";

const sha = "a".repeat(40);
let search = "";
let startRun: () => Promise<unknown> = async () => undefined;
const fetchMock = vi.fn();

vi.mock("next/navigation", () => ({
  useParams: () => ({ systemId: "sys-1" }),
  useSearchParams: () => new URLSearchParams(search),
}));
vi.mock("../../../../../../AppHeader/AppHeader", () => ({
  AppHeader: () => null,
}));
vi.mock(
  "../../../../../../../registry/registry-access",
  async (importActual) => ({
    ...(await importActual<
      typeof import("../../../../../../../registry/registry-access")
    >()),
    getRegistryAccess: () =>
      Promise.resolve({ baseUrl: "https://registry.test", token: null }),
  }),
);

function Probe() {
  useGateVerdictState("sys-1");
  useCoverageQuery("sys-1", sha);
  const mutation = useStartMissingRuns("sys-1", sha);
  startRun = () => mutation.mutateAsync();
  return null;
}

let root: ReturnType<typeof createRoot>;
let container: HTMLDivElement;
beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  fetchMock
    .mockReset()
    .mockImplementation(async () =>
      Response.json({ reason: "r", head_sha: sha }),
    );
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  root.unmount();
  container.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mount() {
  root.render(
    <QueryClientProvider client={new QueryClient()}>
      <I18nProvider initialLocale="en">
        <Probe />
        <NotApplicableClient />
      </I18nProvider>
    </QueryClientProvider>,
  );
}

test.each([
  ["&repository_id=123", "&repository_id=123"],
  ["", ""],
  ["&repository_id=12%26x%3D1", ""],
])("sends the id of the page URL %s", async (inUrl, sent) => {
  search = `repository=acme/web&pr=7&sha=${sha}${inUrl}`;
  mount();
  await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  await startRun();
  const urls = fetchMock.mock.calls.map(([url]) => String(url));
  const base = "https://registry.test/api/v1/systems/sys-1/pr-validations";
  expect(urls.slice(0, 3)).toEqual(
    expect.arrayContaining([
      `${base}/missing-runs?sha=${sha}${sent}`,
      `${base}/not-applicable?pr_number=7&sha=${sha}${sent}`,
      `${base}?sha=${sha}${sent}`,
    ]),
  );
});

test.each([
  ['{"error":"down"}', "down"],
  ["<html>Bad gateway</html>", "HTTP 500"],
])(
  "a failed start with body %s is logged and returned",
  async (body, reason) => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    search = `sha=${sha}`;
    fetchMock.mockImplementation(
      async () => new Response(body, { status: 500 }),
    );
    mount();
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await expect(startRun()).rejects.toEqual(new StartRunsError(reason, null));
    expect(console.error).toHaveBeenCalledExactlyOnceWith(
      "Start missing runs failed",
      {
        status: 500,
        error: "ApiError",
        reason,
        trace_id: null,
        span_id: null,
      },
    );
  },
);
