import "@mantine/core/styles.css";
import "../../../design-system/build/css/themes.css";
import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { FigureStrip, type FigureSquare } from "./FigureStrip";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

const link = (index: number, label: string): FigureSquare => ({
  result: "fail",
  id: `s${index}`,
  group: "g",
  kind: "step",
  label,
  href: `#s${index}`,
});

function renderStrip(
  results: FigureSquare[],
  size: "large" | "small",
  style: Partial<CSSStyleDeclaration> = {},
) {
  container = document.createElement("div");
  Object.assign(container.style, { width: "360px", ...style });
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <MemoryRouter>
        <FigureStrip
          caption="steps failed"
          results={results}
          size={size}
          value="1/1"
        />
      </MemoryRouter>
    </MantineProvider>,
  );
}

test("a step square keeps 8px of look and offers a 24px tall hit area", async () => {
  renderStrip(
    Array.from({ length: 6 }, (_, index) => link(index, `step ${index}`)),
    "small",
  );

  await expect.poll(() => document.querySelectorAll("a").length).toBe(6);
  const step = document.querySelector("a");
  const box = step?.getBoundingClientRect();
  expect(box?.width).toBe(8);
  expect(box?.height).toBe(8);
  expect(getComputedStyle(step ?? document.body, "::before").height).toBe(
    "24px",
  );
  // 7px above the square is outside its look but inside its hit area.
  const hit = document.elementFromPoint(
    (box?.left ?? 0) + 4,
    (box?.top ?? 0) - 7,
  );
  expect(hit).toBe(step);
});

test("the tooltip stays inside the viewport at the right edge", async () => {
  const label = "a-flow-with-a-long-name-that-needs-the-room · Failed";
  renderStrip(
    Array.from({ length: 6 }, (_, index) => link(index, label)),
    "large",
    {
      marginLeft: `${document.documentElement.clientWidth - 120}px`,
      width: "120px",
    },
  );

  await userEvent.hover(page.getByRole("link").last());

  await expect.element(page.getByRole("tooltip")).toBeVisible();
  const tooltip = document.querySelector<HTMLElement>(".figure-strip-tooltip");
  if (!tooltip) throw new Error("no tooltip");
  await expect
    .poll(() => tooltip.getBoundingClientRect().right)
    .toBeLessThanOrEqual(document.documentElement.clientWidth);
  expect(tooltip.getBoundingClientRect().left).toBeGreaterThanOrEqual(0);
});

test("step squares sit 24px apart so no two 24px hit areas overlap", async () => {
  renderStrip(
    Array.from({ length: 40 }, (_, index) => link(index, `step ${index}`)),
    "small",
    { width: "120px" },
  );

  await expect.poll(() => document.querySelectorAll("a").length).toBe(40);
  const tops = [
    ...new Set(
      [...document.querySelectorAll("a")].map(
        (a) => a.getBoundingClientRect().top,
      ),
    ),
  ].sort((a, b) => a - b);
  expect(tops.length).toBeGreaterThan(1);
  expect(tops[1] - tops[0]).toBeGreaterThanOrEqual(24);
  const [first, second] = [...document.querySelectorAll("a")];
  expect(
    second.getBoundingClientRect().left - first.getBoundingClientRect().left,
  ).toBeGreaterThanOrEqual(24);
});
