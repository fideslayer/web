import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { api } from "../../../../api";
import type { Flow } from "../../../../apiTypes";
import { I18nProvider } from "../../../../i18n";
import { FlowDiagram } from "../FlowDiagram";
import { FlowPage } from "../page";

vi.mock("../../../../api", { spy: true });
vi.mock("../../../hooks", () => ({ useAppSelector: () => false }));
vi.mock("../../../../auth/workspace-context", () => ({
  useWorkspaceContext: () => ({ selectedWorkspaceId: "workspace-fixture" }),
}));

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
let client: QueryClient | undefined;
const savedFlow: Flow = {
  id: "flow-diagram-fixture",
  system_id: "system-fixture",
  name: "Saved diagram fixture",
  instructions: "Check the saved Flow",
  report_ids: [],
  created_at: "2026-09-16T00:00:00Z",
  mermaid_flowchart:
    "flowchart TD\n  saved[Saved source] --> verified[Verified result]",
};

function renderFlow(content: ReactNode = <FlowPage />) {
  vi.mocked(api.listReports).mockResolvedValue([]);
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <QueryClientProvider client={client}>
          <MemoryRouter initialEntries={["/flows/flow-diagram-fixture"]}>
            <Routes>
              <Route path="/flows/:flowId" element={content} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      </I18nProvider>
    </MantineProvider>,
  );
}

afterEach(() => {
  root?.unmount();
  container?.remove();
  client?.clear();
  vi.restoreAllMocks();
});

test("renders actual saved Mermaid SVG on the Flow detail page", async () => {
  vi.mocked(api.getFlow).mockResolvedValue(savedFlow);
  renderFlow();
  await expect
    .poll(
      () =>
        container?.querySelector(".mermaid-flowchart svg")?.textContent ?? "",
      { timeout: 15_000 },
    )
    .toContain("Saved source");
  // Mermaid 11 uses global htmlLabels; SVG text must not become HTML labels.
  expect(
    container?.querySelector(".mermaid-flowchart foreignObject"),
  ).toBeNull();
  expect(
    container?.querySelector(".mermaid-flowchart svg text"),
  ).not.toBeNull();
  const diagram = page.getByRole("img", { name: "Flowchart diagram" });
  await expect.element(diagram).toBeVisible();
  expect(
    container?.querySelector(".mermaid-flowchart svg")?.getBoundingClientRect()
      .height,
  ).toBeGreaterThan(0);
  await expect
    .element(page.getByRole("button", { name: "Save flow", exact: true }))
    .toBeVisible();
});

test.each([undefined, "", " \n "])(
  "shows an honest empty state for absent source %s",
  async (source) => {
    vi.mocked(api.getFlow).mockResolvedValue({
      ...savedFlow,
      mermaid_flowchart: source,
    });
    renderFlow();
    await expect
      .element(page.getByText("No diagram has been saved for this Flow."))
      .toBeVisible();
    expect(container?.querySelector(".mermaid-flowchart svg")).toBeNull();
  },
);

test.each([
  "sequenceDiagram",
  "flowchart TD\n A[unfinished",
  'flowchart TD\n A --> B\n click A "https://example.com"',
])("safely rejects invalid saved source %s", async (source) => {
  vi.mocked(api.getFlow).mockResolvedValue({
    ...savedFlow,
    mermaid_flowchart: source,
  });
  renderFlow();
  await expect.element(page.getByRole("alert")).toBeVisible();
  expect(container?.querySelector(".mermaid-flowchart svg")).toBeNull();
  await expect
    .element(page.getByRole("button", { name: "Save flow", exact: true }))
    .toBeVisible();
});

test("handles a nullable source defensively without inventing a diagram", async () => {
  renderFlow(<FlowDiagram source={null} />);
  await expect
    .element(page.getByText("No diagram has been saved for this Flow."))
    .toBeVisible();
  expect(container?.querySelector("svg")).toBeNull();
});

test("keeps loading state without a diagram", async () => {
  vi.mocked(api.getFlow).mockReturnValue(
    new Promise(() => {
      // Keep the request pending to exercise the loading resource state.
    }),
  );
  renderFlow();
  await expect.element(page.getByText("Loading flow…")).toBeVisible();
  expect(container?.querySelector(".mermaid-flowchart")).toBeNull();
});

test("keeps resource errors without a diagram or editor", async () => {
  vi.mocked(api.getFlow).mockRejectedValue(new Error("Unavailable"));
  renderFlow();
  await expect.element(page.getByRole("alert")).toBeVisible();
  expect(container?.querySelector(".mermaid-flowchart")).toBeNull();
  expect(container?.querySelector("form")).toBeNull();
});
