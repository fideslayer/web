import "@mantine/core/styles.css";
import "../../../../../../../../design-system/build/css/themes.css";
import { createRoot } from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { I18nProvider } from "../../../../../../../i18n";
import { VerdictFigures } from "./VerdictFigures";
import type { VerdictCounts, VerdictItem } from "./verdict-counts";
import {
  FAILED_FLOWS,
  FAILED_STEPS,
  makeCounts,
} from "./verdict-counts.fixture";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

function renderFigures(counts: VerdictCounts | null, search = "") {
  container = document.createElement("div");
  container.style.width = "360px";
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <MemoryRouter
          initialEntries={[`/systems/sys-1/runs/run-1/verdict${search}`]}
        >
          <Routes>
            <Route
              element={<VerdictFigures counts={counts} />}
              path="/systems/:systemId/runs/:runId/verdict"
            />
          </Routes>
        </MemoryRouter>
      </I18nProvider>
    </MantineProvider>,
  );
}

const squares = (name: string) => [
  ...document.querySelectorAll<HTMLAnchorElement>(`a[aria-label^="${name}"]`),
];

test("shows the failed flow and step counts", async () => {
  renderFigures(makeCounts(FAILED_FLOWS, FAILED_STEPS));

  await expect.element(page.getByText("3/5")).toBeVisible();
  await expect.element(page.getByText("flows failed")).toBeVisible();
  await expect.element(page.getByText("4/27")).toBeVisible();
  await expect.element(page.getByText("steps failed")).toBeVisible();
  await expect
    .poll(() => document.querySelectorAll("a.figure-strip-square").length)
    .toBe(32);
  const flowSquare = document.querySelector("a[aria-label^='flow-a · flow 1']");
  const stepSquare = document.querySelector("a[aria-label*='step-0']");
  expect(flowSquare?.getBoundingClientRect().width).toBe(24);
  expect(stepSquare?.getBoundingClientRect().width).toBe(8);
});

test("links each square to the run report at its flow or step", async () => {
  renderFigures(makeCounts(FAILED_FLOWS, FAILED_STEPS));

  await expect.poll(() => squares("flow-b").length).toBeGreaterThan(0);
  const flow = document.querySelector("a[aria-label^='flow-b · flow 2']");
  expect(flow?.getAttribute("href")).toBe(
    "/systems/sys-1/runs/run-1/report/flows/b",
  );
  const step = document.querySelector("a[aria-label*='step-10']");
  expect(step?.getAttribute("href")).toBe(
    "/systems/sys-1/runs/run-1/report/flows/b#step-2",
  );
});

test("keeps the page query string before the step hash", async () => {
  renderFigures(makeCounts(FAILED_FLOWS, FAILED_STEPS), "?pr=1128&sha=abc");

  await expect.poll(() => squares("flow-b").length).toBeGreaterThan(0);
  const step = document.querySelector("a[aria-label*='step-10']");
  expect(step?.getAttribute("href")).toBe(
    "/systems/sys-1/runs/run-1/report/flows/b?pr=1128&sha=abc#step-2",
  );
});

test("hover shows the tooltip and dims the unrelated squares", async () => {
  renderFigures(makeCounts(FAILED_FLOWS, FAILED_STEPS));

  const flowC = page.getByRole("link", {
    name: /^flow-c · flow 3 of 5 · Failed$/,
  });
  await userEvent.hover(flowC);

  await expect
    .element(page.getByText("flow-c · flow 3 of 5 · Failed").first())
    .toBeVisible();
  const dimmed = document.querySelectorAll("a.figure-strip-dim");
  // 32 squares: flow c and its 3 steps stay lit, the other 28 dim.
  expect(dimmed.length).toBe(28);
  const lit = document.querySelector("a[aria-label^='flow-c · flow 3']");
  expect(lit).not.toBeNull();
  expect(getComputedStyle(lit ?? document.body).boxShadow).not.toBe("none");

  await userEvent.unhover(flowC);
  await expect
    .poll(() => document.querySelectorAll("a.figure-strip-dim").length)
    .toBe(0);
});

test("wraps 24 flows and keeps the strip inside its column", async () => {
  const ids = Array.from({ length: 24 }, (_, index) => `f${index}`);
  const flows = ids.map((id, index): VerdictItem => ({
    result: "fail",
    id: `flow:${id}`,
    group: id,
    kind: "flow",
    flowName: id,
    flowNumber: index + 1,
  }));
  renderFigures({ flows, steps: [] });

  await expect
    .poll(() => document.querySelectorAll("a.figure-strip-square").length)
    .toBe(24);
  const strip = document.querySelector(".figure-strip-squares");
  expect(strip).not.toBeNull();
  expect(strip?.scrollWidth).toBeLessThanOrEqual(strip?.clientWidth ?? 0);
  expect(strip?.clientHeight).toBeGreaterThan(24);
});

test("shows no flow count while the counts are null", async () => {
  renderFigures(null);

  await expect.element(page.getByText("flows failed")).not.toBeInTheDocument();
});

test("shows zero failed when every flow and step passed", async () => {
  renderFigures(makeCounts(new Set(), new Set()));

  await expect.element(page.getByText("0/5")).toBeVisible();
  await expect.element(page.getByText("0/27")).toBeVisible();
});
