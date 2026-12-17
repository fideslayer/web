import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../../../../i18n";
import type { SquareResult } from "../../../../../../../components/FigureStrip/FigureStrip";
import { VerdictFigures } from "./VerdictFigures";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

// 27 steps. Steps 1, 3, 7 and 14 failed.
const failedSteps = new Set([1, 3, 7, 14]);
const steps: SquareResult[] = Array.from({ length: 27 }, (_, index) =>
  failedSteps.has(index) ? "fail" : "pass",
);

function renderFigures(
  counts: {
    flows: SquareResult[];
    steps: SquareResult[];
  } | null,
) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <I18nProvider initialLocale="en">
      <VerdictFigures counts={counts} />
    </I18nProvider>,
  );
}

test("shows the failed flow and step counts", async () => {
  renderFigures({
    flows: ["fail", "fail", "fail", "pass", "pass"],
    steps,
  });

  await expect.element(page.getByText("3/5")).toBeVisible();
  await expect.element(page.getByText("flows failed")).toBeVisible();
  await expect.element(page.getByText("4/27")).toBeVisible();
  await expect.element(page.getByText("steps failed")).toBeVisible();
});

test("shows no flow count while the counts are null", async () => {
  renderFigures(null);

  await expect.element(page.getByText("flows failed")).not.toBeInTheDocument();
});

test("shows zero failed when every flow and step passed", async () => {
  renderFigures({
    flows: ["pass", "pass", "pass", "pass", "pass"],
    steps: Array.from({ length: 27 }, (): SquareResult => "pass"),
  });

  await expect.element(page.getByText("0/5")).toBeVisible();
  await expect.element(page.getByText("0/27")).toBeVisible();
});
