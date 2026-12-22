import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { api } from "../../api";
import { I18nProvider } from "../../i18n";
import { FlowPage } from "./[flowId]/page";
import {
  measureFlowInstructions,
  prepareFlowInstructionsLayout,
} from "../../components/FlowForm/instructions-budget/flow-instructions-budget";

vi.mock("../../api", { spy: true });
vi.mock("../hooks", () => ({ useAppSelector: () => false }));
vi.mock("../../auth/workspace-context", () => ({
  useWorkspaceContext: () => ({ selectedWorkspaceId: "workspace-fixture" }),
}));
let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
let client: QueryClient | undefined;

function renderEditor(instructions: string) {
  vi.clearAllMocks();
  const flow = {
    id: "budget-flow",
    name: "Budget Flow",
    instructions,
    system_id: null,
    report_ids: [],
    created_at: "2026-09-22T00:00:00Z",
    mermaid_flowchart: "",
  };
  vi.mocked(api.getFlow).mockResolvedValue(flow);
  vi.mocked(api.updateFlow).mockResolvedValue(flow);
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <QueryClientProvider client={client}>
          <MemoryRouter initialEntries={["/flows/budget-flow"]}>
            <Routes>
              <Route path="/flows/:flowId" element={<FlowPage />} />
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

test("edit rejects an unbroken 21-row word without losing the draft; 20 rows save", async () => {
  await page.viewport(360, 800);
  await prepareFlowInstructionsLayout();
  renderEditor("Original instructions");
  let tooLong = "a";
  while (measureFlowInstructions(tooLong) < 21) tooLong += "a";
  const accepted = tooLong.slice(0, -1);
  expect(measureFlowInstructions(accepted)).toBe(20);
  const input = page.getByRole("textbox", { name: "Instructions" });
  await input.fill(tooLong);
  expect(input.element().scrollHeight).toBe(21 * 24);
  await page.getByRole("button", { name: "Save flow", exact: true }).click();
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Your draft has been kept");
  expect(api.updateFlow).not.toHaveBeenCalled();
  await expect.element(input).toHaveValue(tooLong);
  await input.fill(accepted);
  await page.getByRole("button", { name: "Save flow", exact: true }).click();
  await expect.poll(() => vi.mocked(api.updateFlow).mock.calls.length).toBe(1);
  expect(vi.mocked(api.updateFlow).mock.calls[0]?.[1].instructions).toBe(
    accepted,
  );
});

test("metadata-only edits keep legacy oversized source unchanged", async () => {
  await page.viewport(360, 800);
  const legacy = "Existing instructions\n".repeat(30);
  renderEditor(legacy);
  await page
    .getByRole("textbox", { name: "Name", exact: true })
    .fill("Renamed Flow");
  await expect
    .element(page.getByRole("textbox", { name: "Instructions" }))
    .toHaveValue(legacy);
  await page.getByRole("button", { name: "Save flow", exact: true }).click();
  await expect.poll(() => vi.mocked(api.updateFlow).mock.calls.length).toBe(1);
  expect(vi.mocked(api.updateFlow).mock.calls[0]?.[1]).toMatchObject({
    name: "Renamed Flow",
    instructions: legacy,
  });
});
