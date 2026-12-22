import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { api } from "../../api";
import { I18nProvider } from "../../i18n";
import { FlowForm } from "../../components/FlowForm/FlowForm";
import { FlowGoalStep } from "../../components/FlowForm/FlowGoalStep/FlowGoalStep";
import {
  measureFlowInstructions,
  prepareFlowInstructionsLayout,
} from "../../components/FlowForm/instructions-budget/flow-instructions-budget";

vi.mock("../../api", { spy: true });
let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
let client: QueryClient | undefined;

function render(content: ReactNode) {
  vi.clearAllMocks();
  vi.mocked(api.listReports).mockResolvedValue([]);
  vi.mocked(api.listFlows).mockResolvedValue([]);
  vi.mocked(api.createFlow).mockImplementation(async (request) => ({
    ...request,
    id: "created-flow",
    created_at: "2026-09-22T00:00:00Z",
    name: request.name ?? "Flow",
    system_id: request.system_id ?? "system",
    report_ids: request.report_ids ?? [],
    mermaid_flowchart: request.mermaid_flowchart ?? "",
  }));
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <QueryClientProvider client={client}>
          <MemoryRouter>{content}</MemoryRouter>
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

function boundary(token: string, rows: number) {
  let value = token;
  for (
    let index = 0;
    index < 3000 && measureFlowInstructions(value) < rows;
    index += 1
  )
    value += token;
  expect(measureFlowInstructions(value)).toBe(rows);
  return value;
}

for (const kind of ["form", "goal"] as const) {
  for (const token of [
    "Check the payment outcome. ",
    "abcdefghij",
    "👨‍👩‍👧‍👦 👍🏽 🇮🇱 ",
    "בדיקת תוצאת התשלום ",
    "/ReusableCheckout ",
    "Check\n",
  ]) {
    test(`${kind} ${token}: pasted 21 wrapped lines preserve the draft and block mutation; 20 save`, async () => {
      await page.viewport(360, 800);
      await prepareFlowInstructionsLayout();
      const onCreated = vi.fn();
      render(
        kind === "form" ? (
          <FlowForm
            onCreated={onCreated}
            systemRecords={[{ id: "system", name: "System" }]}
          />
        ) : (
          <FlowGoalStep systemId="system" />
        ),
      );
      const input = page.getByRole("textbox", { name: "Instructions" });
      const tooLong = boundary(token, 21);
      await input.fill(tooLong);
      const preview = page.getByTestId("flow-instructions-preview").element();
      expect(preview.getBoundingClientRect().height).toBe(21 * 24);
      expect(preview.getBoundingClientRect().width).toBe(252);
      expect(input.element().scrollHeight).toBe(21 * 24);
      expect(getComputedStyle(input.element()).fontSize).toBe("16px");
      expect(getComputedStyle(input.element()).fontFamily).toBe(
        getComputedStyle(preview).fontFamily,
      );
      await page.getByRole("button", { name: "Create flow" }).click();
      expect(api.createFlow).not.toHaveBeenCalled();
      await expect.element(input).toHaveValue(tooLong);
      await expect
        .element(page.getByRole("alert"))
        .toHaveTextContent("Your draft has been kept");
      const accepted = boundary(token, 20);
      await input.fill(accepted);
      expect(preview.getBoundingClientRect().height).toBe(20 * 24);
      await page.getByRole("button", { name: "Create flow" }).click();
      await expect
        .poll(() => vi.mocked(api.createFlow).mock.calls.length)
        .toBe(1);
      expect(vi.mocked(api.createFlow).mock.calls[0]?.[0].instructions).toBe(
        accepted,
      );
    });
  }
}
