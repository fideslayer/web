import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { pluginHomes } from "spatial-plugin-grid";
import { I18nProvider } from "../../../i18n";
import { DynamicDashboardGrid } from "../DynamicDashboardGrid";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;
afterEach(() => {
  root?.unmount();
  container?.remove();
});
function panel(selector: string): HTMLElement {
  const result = document.querySelector<HTMLElement>(selector);
  if (!result) throw new Error(`Missing panel ${selector}`);
  return result;
}
test.each([1440, 390])(
  "%s: physical cells and stage occlusion agree in RTL",
  async (width) => {
    await page.viewport(width, 700);
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    const draftLabel = "Draft";
    root.render(
      <I18nProvider initialLocale="he">
        <DynamicDashboardGrid
          blocks={pluginHomes.map((home) => ({
            id: `clock-${home}`,
            type: "clock",
            home,
            timeZone: "UTC",
          }))}
        >
          <input aria-label={draftLabel} />
        </DynamicDashboardGrid>
      </I18nProvider>,
    );
    await expect.element(page.getByRole("textbox")).toBeVisible();
    const stage = panel(".spg-stage");
    const cell = (home: string) => panel(`[data-home="${home}"]`);
    expect(document.querySelectorAll(".spg-plugin")).toHaveLength(10);
    expect(cell("11").getBoundingClientRect().left).toBeLessThan(
      cell("14").getBoundingClientRect().left,
    );
    expect(stage.getBoundingClientRect().top).toBe(
      cell("31").getBoundingClientRect().top,
    );
    expect(stage.getBoundingClientRect().left).toBe(
      cell("12").getBoundingClientRect().left,
    );
    for (const home of pluginHomes) {
      expect(cell(home).inert).toBe(false);
      const clock = cell(home).querySelector(".dashboard-clock");
      expect(clock?.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        cell(home).getBoundingClientRect().bottom,
      );
    }
    if (width === 390) {
      expect(stage.getBoundingClientRect().left).toBeGreaterThanOrEqual(0);
      expect(stage.getBoundingClientRect().right).toBeLessThanOrEqual(width);
    }
    await page.getByRole("button", { name: "Expand ↗", exact: true }).click();
    await expect.poll(() => stage.dataset.state).toBe("expanded");
    expect(stage.getBoundingClientRect().top).toBe(
      cell("22").getBoundingClientRect().top,
    );
    expect(cell("22").inert).toBe(true);
    expect(cell("23").inert).toBe(true);
    expect(cell("12").inert).toBe(false);
    expect(cell("13").inert).toBe(false);
    expect(stage.getBoundingClientRect().bottom).toBe(
      cell("34").getBoundingClientRect().bottom,
    );
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width);
    if (width === 390) {
      const viewport = panel(".dashboard-viewport");
      expect(viewport.scrollWidth).toBeGreaterThan(viewport.clientWidth);
      cell("14").scrollIntoView({ inline: "end" });
      expect(cell("14").getBoundingClientRect().right).toBeLessThanOrEqual(
        width,
      );
    }
  },
);
