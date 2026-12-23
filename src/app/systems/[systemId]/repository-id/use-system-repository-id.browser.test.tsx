import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import NotApplicableClient from "../../../../../app/systems/[systemId]/not-applicable/NotApplicableClient";
import { I18nProvider } from "../../../../i18n";
import {
  useCoverageQuery,
  useStartMissingRuns,
} from "../runs/[runId]/verdict/coverage-section/coverage-queries";
import { useGateVerdictState } from "../runs/[runId]/verdict/run-verdict-gate";
const sha = "a".repeat(40);
const base = "https://registry.test/api/v1/systems/sys-1";
const linked = [{ repository_id: "123", repository: "acme/web" }];
let search = "";
let listAnswer: () => Response = () => Response.json(linked);
let startRun: () => Promise<unknown> = async () => undefined;
const fetchMock = vi.fn();

vi.mock("next/navigation", () => ({
  notFound: () => undefined,
  useParams: () => ({ systemId: "sys-1" }),
  useSearchParams: () => new URLSearchParams(search),
}));
vi.mock("../../../AppHeader/AppHeader", () => ({ AppHeader: () => null }));
vi.mock("../../../../registry/registry-access", async (importActual) => ({
  ...(await importActual<
    typeof import("../../../../registry/registry-access")
  >()),
  getRegistryAccess: () =>
    Promise.resolve({ baseUrl: "https://registry.test", token: null }),
}));

function Probe() {
  useGateVerdictState("sys-1");
  useCoverageQuery("sys-1", sha);
  const mutation = useStartMissingRuns("sys-1", sha);
  startRun = () => mutation.mutateAsync();
  return null;
}

function answer(url: string): Response {
  if (url.endsWith("/github-repositories")) return listAnswer();
  if (url.includes("/not-applicable"))
    return Response.json({ reason: "r", head_sha: sha });
  if (url.includes("/missing-runs")) return Response.json({ started: [] });
  return Response.json({ status: "passed", run_id: "run-1", coverage: [] });
}

const urls = () => fetchMock.mock.calls.map(([url]) => String(url));
const isList = (url: string) => url.endsWith("/github-repositories");
const lists = () => urls().filter(isList);
const registry = () => urls().filter((url) => !isList(url));

let root: ReturnType<typeof createRoot>;
let container: HTMLDivElement;
beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  search = "";
  listAnswer = () => Response.json(linked);
  fetchMock
    .mockReset()
    .mockImplementation(async (url: unknown) => answer(String(url)));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  root.unmount();
  container.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mount(client = new QueryClient()) {
  root.render(
    <QueryClientProvider client={client}>
      <I18nProvider initialLocale="en">
        <Probe />
        <NotApplicableClient />
      </I18nProvider>
    </QueryClientProvider>,
  );
}

const gateUrl = `${base}/pr-validations?sha=${sha}`;
const notApplicableUrl = `${base}/pr-validations/not-applicable?pr_number=7&sha=${sha}`;

async function expectGateAndNotApplicableOnce() {
  await vi.waitFor(() =>
    expect(registry()).toEqual(
      expect.arrayContaining([gateUrl, notApplicableUrl]),
    ),
  );
  expect(registry()).toHaveLength(2);
}

test("(a) sends the linked repository_id on every registry call", async () => {
  search = `repository=ACME/Web&pr=7&sha=${sha}`;
  mount();
  await vi.waitFor(() =>
    expect(urls()).toContain(`${gateUrl}&repository_id=123`),
  );
  await startRun();
  expect(lists()).toEqual([`${base}/github-repositories`]);
  expect(urls()).toContain(
    `${base}/pr-validations/missing-runs?sha=${sha}&repository_id=123`,
  );
  expect(urls()).toContain(
    `${base}/pr-validations/not-applicable?pr_number=7&sha=${sha}&repository_id=123`,
  );
  const without = registry().filter(
    (url) => !url.endsWith("&repository_id=123"),
  );
  expect(without).toEqual([]);
});

test("(b) sends no repository_id when the URL repository is not linked", async () => {
  search = `repository=acme/other&pr=7&sha=${sha}`;
  mount();
  await vi.waitFor(() => expect(urls()).toContain(gateUrl));
  expect(lists()).toHaveLength(1);
  await expectGateAndNotApplicableOnce();
});

test("(c) never requests the list when the URL has no repository", async () => {
  search = `pr=7&sha=${sha}`;
  mount();
  await vi.waitFor(() => expect(registry()).toContain(gateUrl));
  expect(lists()).toEqual([]);
  expect(registry()).toEqual([gateUrl]);
});

test.each([404, 500])(
  "(d) a list that answers %i sends no repository_id and is asked again",
  async (status) => {
    listAnswer = () => new Response("boom", { status });
    search = `repository=acme/web&pr=7&sha=${sha}`;
    const client = new QueryClient();
    mount(client);
    await vi.waitFor(() => expect(urls()).toContain(gateUrl));
    expect(lists()).toHaveLength(1);
    await expectGateAndNotApplicableOnce();

    root.unmount();
    root = createRoot(container);
    listAnswer = () => Response.json(linked);
    mount(client);
    await vi.waitFor(() => expect(lists()).toHaveLength(2));
  },
);
