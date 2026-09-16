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
  await expect.poll(labelFill, { timeout: 15_000 }).toBe("rgb(51, 51, 51)");
  render("dark");
  await expect.poll(labelFill, { timeout: 15_000 }).toBe("rgb(204, 204, 204)");
  expect(container.querySelector("svg")?.textContent).toContain("Checkout");
  expect(container.querySelector("foreignObject")).toBeNull();
  render("light");
  await expect.poll(labelFill, { timeout: 15_000 }).toBe("rgb(51, 51, 51)");
});
