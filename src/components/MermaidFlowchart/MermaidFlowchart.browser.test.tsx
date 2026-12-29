import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { I18nProvider } from "../../i18n";
import { MermaidFlowchart } from "./MermaidFlowchart";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
});

test.each(["flowchart TD", "graph TB", "flowchart BT", "graph RL"])(
  "renders %s source left-to-right without modifying its labels",
  async (declaration) => {
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    root.render(
      <MantineProvider>
        <I18nProvider initialLocale="en">
          <MermaidFlowchart
            source={`${declaration}\n start[TD label] --> done[RL label]`}
          />
        </I18nProvider>
      </MantineProvider>,
    );
    await expect
      .poll(
        () => {
          const first = container
            ?.querySelector('[data-id="start"]')
            ?.getBoundingClientRect();
          const last = container
            ?.querySelector('[data-id="done"]')
            ?.getBoundingClientRect();
          return Boolean(
            first &&
            last &&
            last.left > first.right &&
            Math.abs(first.top - last.top) < 1,
          );
        },
        { timeout: 15_000 },
      )
      .toBe(true);
    expect(container.querySelector("svg")?.textContent).toContain("TD label");
    expect(container.querySelector("svg")?.textContent).toContain("RL label");
  },
);

test("re-renders saved SVG labels when the application theme changes", async () => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  const source = "flowchart LR\n  start[Checkout] --> done[Confirmed]";
  function render(colorScheme: "light" | "dark") {
    root?.render(
      <MantineProvider forceColorScheme={colorScheme}>
        <I18nProvider initialLocale="en">
          <MermaidFlowchart source={source} />
        </I18nProvider>
      </MantineProvider>,
    );
  }
  function labelFill() {
    const label = container?.querySelector("svg .node text");
    return label ? getComputedStyle(label).fill : "";
  }
  render("light");
  await expect.poll(labelFill, { timeout: 15_000 }).not.toBe("");
  const lightFill = labelFill();
  render("dark");
  await expect.poll(labelFill, { timeout: 15_000 }).not.toBe(lightFill);
  expect(container.querySelector("svg")?.textContent).toContain("Checkout");
  expect(container.querySelector("foreignObject")).toBeNull();
  render("light");
  await expect.poll(labelFill, { timeout: 15_000 }).toBe(lightFill);
});
