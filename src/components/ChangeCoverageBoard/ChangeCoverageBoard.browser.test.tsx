import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { flows } from "../../stories/sampleData";
import { ChangeCoverageBoard } from "./ChangeCoverageBoard";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("retries the same Flow after its Run start request fails", async () => {
  const startedFlowIds: string[] = [];
  let attempt = 0;
  const startRun: ChangeCoverageBoardProps["onStartRun"] = async (flowId) => {
    startedFlowIds.push(flowId);
    attempt += 1;
    if (attempt === 1) throw new Error("Registry is unavailable");
  };
  renderChangeCoverageBoard(startRun);

  await page.getByRole("button", { name: "Start run" }).click();
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("We could not start this Run");

  await page.getByRole("button", { name: "Retry coverage" }).click();
  await expect.poll(() => startedFlowIds).toHaveLength(2);
  expect(startedFlowIds).toEqual([flows[0].id, flows[0].id]);
});

test("hides the retry action until its coverage request completes", async () => {
  let attempt = 0;
  let retryCompleted = false;
  let completeRetry: (() => void) | undefined;
  const retry = new Promise<void>((resolve) => {
    completeRetry = resolve;
  });
  const startRun: ChangeCoverageBoardProps["onStartRun"] = async () => {
    attempt += 1;
    if (attempt === 1) throw new Error("Registry is unavailable");
    await retry;
    retryCompleted = true;
  };
  renderChangeCoverageBoard(startRun);

  await page.getByRole("button", { name: "Start run" }).click();
  const retryButton = page.getByRole("button", { name: "Retry coverage" });
  await retryButton.click();

  await expect.poll(() => attempt).toBe(2);
  await expect
    .poll(() => container?.querySelector('[role="alert"]'))
    .toBeNull();
  expect(attempt).toBe(2);

  if (!completeRetry) throw new Error("Retry request was not initialized");
  completeRetry();

  await expect.poll(() => retryCompleted).toBe(true);
});

test("returns to the full coverage list after clearing an empty state filter", async () => {
  renderChangeCoverageBoard(async () => undefined);

  await page.getByRole("textbox", { name: "Coverage state" }).click();
  await page.getByRole("option", { name: "blocked" }).click();

  await expect
    .element(page.getByText("No changes match this coverage state."))
    .toBeVisible();
  await page.getByRole("button", { name: "Clear filter" }).click();

  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 1 of 1 changes.");
  await expect.element(page.getByText(flows[0].name)).toBeVisible();
});

test("filters mixed coverage and restores hidden rows", async () => {
  const blockedFlow = {
    ...flows[0],
    id: "blocked-flow",
    name: "Blocked flow",
    instructions: "",
  };
  renderChangeCoverageBoard(async () => undefined, [flows[0], blockedFlow]);
  await page.getByRole("textbox", { name: "Coverage state" }).click();
  await page.getByRole("option", { name: "blocked" }).click();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 1 of 2 changes.");
  await expect
    .element(page.getByText("Blocked flow", { exact: true }))
    .toBeVisible();
  await expect
    .element(page.getByText(flows[0].name, { exact: true }))
    .not.toBeInTheDocument();
  await page.getByRole("button", { name: "Clear filter" }).click();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 2 of 2 changes.");
  await expect
    .element(page.getByText(flows[0].name, { exact: true }))
    .toBeVisible();
});

function renderChangeCoverageBoard(
  onStartRun: ChangeCoverageBoardProps["onStartRun"],
  coverageFlows = [flows[0]],
) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <MemoryRouter>
        <I18nProvider initialLocale="en">
          <ChangeCoverageBoard
            flows={coverageFlows}
            onOpenRun={() => undefined}
            onStartRun={onStartRun}
            runs={[]}
          />
        </I18nProvider>
      </MemoryRouter>
    </MantineProvider>,
  );
}

type ChangeCoverageBoardProps = Parameters<typeof ChangeCoverageBoard>[0];
