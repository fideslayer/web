import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../../../../i18n";
import {
  evidence as sampleEvidence,
} from "../../../../../../../stories/sampleEvidenceData";
import { CoverageSection } from "./CoverageSection";

const { routeParams, searchParams } = vi.hoisted(() => ({
  routeParams: { systemId: "s1", runId: "r1" },
  searchParams: new URLSearchParams({ sha: "a".repeat(40) }),
}));

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useParams: () => routeParams,
  useSearchParams: () => searchParams,
}));

// AppHeader reads app state, which this test does not mount. The header is not under test.
vi.mock("../../../../../../AppHeader/AppHeader", () => ({
  AppHeader: () => <header data-mock="app-header" />,
}));

vi.mock(
  "../../../../../../../auth/session/auth-session",
  async (importOriginal) => ({
    ...(await importOriginal<object>()),
    useAuthSession: () => ({ user: { sub: "u1", name: "Tester" } }),
  }),
);

const LOADING_TEXT = "Loading the verdict for this commit.";

let container: HTMLDivElement | undefined;
let root: Root | undefined;
let gateReads = 0;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("a commit with no run shows the older page with NO RUN and reads the gate a fixed few times", async () => {
  stubFetch({ status: 404, body: { error: "not found" } });
  mount();

  await vi.waitFor(() => expect(gateReads).toBeGreaterThan(0));
  await new Promise((resolve) => setTimeout(resolve, 500));

  await expect
    .element(page.getByRole("heading", { name: "NO RUN", exact: true }))
    .toBeVisible();
  expect(document.body.textContent).not.toContain(LOADING_TEXT);
  expect(gateReads).toBeLessThanOrEqual(2);
});

test("a commit with no run, run evidence readable: older page shows and the gate is read a fixed few times", async () => {
  stubFetch({ status: 200, body: sampleEvidence });
  mount();

  await vi.waitFor(() => expect(gateReads).toBeGreaterThan(0));
  await new Promise((resolve) => setTimeout(resolve, 500));

  await expect
    .element(page.getByRole("heading", { name: "GO", exact: true }))
    .toBeVisible();
  expect(document.body.textContent).not.toContain(LOADING_TEXT);
  expect(gateReads).toBeLessThanOrEqual(2);
});

function mount() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <QueryClientProvider client={client}>
      <I18nProvider initialLocale="en">
        <CoverageSection />
      </I18nProvider>
    </QueryClientProvider>,
  );
}

type Reply = { status: number; body: unknown };

// Answers the gate read with 404 no_run and counts it. The run evidence read gets `evidenceReply`.
function stubFetch(evidenceReply: Reply) {
  gateReads = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(
        String(input instanceof Request ? input.url : input),
        location.href,
      );
      if (url.pathname.endsWith("/pr-validations")) {
        gateReads += 1;
        return jsonReply({
          status: 404,
          body: { error: "no run", reason: "no_run" },
        });
      }
      if (url.pathname.endsWith("/evidence")) return jsonReply(evidenceReply);
      return jsonReply({ status: 404, body: { error: "not found" } });
    }),
  );
}

function jsonReply({ status, body }: Reply) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}
