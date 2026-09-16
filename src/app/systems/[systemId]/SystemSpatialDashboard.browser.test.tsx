import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { I18nProvider, type Locale } from "../../../i18n";
import { SystemSpatialDashboard } from "./SystemSpatialDashboard";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;
const labels = ["environment", "access", "flow", "report", "run", "history"];
const nextStep = "Review the latest run";

afterEach(() => {
  root?.unmount();
  container?.remove();
});

function renderDashboard(locale: Locale = "en") {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <I18nProvider initialLocale={locale}>
      <SystemSpatialDashboard
        nextStep={
          <a href="/workspace/demo/systems/test/runs/history">{nextStep}</a>
        }
        environment={
          <a href="/workspace/demo/systems/test/environment">{labels[0]}</a>
        }
        access={<a href="/workspace/demo/systems/test/access">{labels[1]}</a>}
        flow={<a href="/workspace/demo/systems/test/flow">{labels[2]}</a>}
        report={<a href="/workspace/demo/systems/test/report">{labels[3]}</a>}
        run={<a href="/workspace/demo/systems/test/run">{labels[4]}</a>}
        history={<a href="/workspace/demo/systems/test/history">{labels[5]}</a>}
      />
    </I18nProvider>,
  );
}

test("desktop mounts the published grid, expands a card and restores it with Escape", async () => {
  await page.viewport(1440, 1000);
  renderDashboard();
  const environment = page.getByRole("region", {
    name: "Environments",
    exact: true,
  });
  await expect.element(environment).toBeVisible();
  for (const label of labels) {
    await expect
      .element(page.getByRole("link", { name: label, exact: true }))
      .toBeVisible();
  }
  await environment.getByRole("combobox").selectOptions("2x2");
  await expect.element(environment).toHaveAttribute("data-size", "2x2");
  await expect
    .poll(() =>
      document.querySelector('[data-home="12"]')?.hasAttribute("inert"),
    )
    .toBe(true);
  environment.getByRole("combobox").element().focus();
  await userEvent.keyboard("{Escape}");
  await expect.element(environment).toHaveAttribute("data-size", "1x1");
  await expect
    .poll(() =>
      document.querySelector('[data-home="12"]')?.hasAttribute("inert"),
    )
    .toBe(false);
  await expect
    .element(page.getByRole("link", { name: nextStep }))
    .toHaveAttribute("href", "/workspace/demo/systems/test/runs/history");
  expect(document.querySelectorAll("a")).toHaveLength(7);
  await page.getByRole("button", { name: "Expand ↗", exact: true }).click();
  await expect
    .poll(() =>
      document.querySelector(".spg-stage")?.getAttribute("data-expanded"),
    )
    .toBe("true");
  await page
    .getByRole("button", { name: "Lock expanded stage", exact: true })
    .click();
  await expect
    .poll(() =>
      document.querySelector(".spg-stage")?.getAttribute("data-locked"),
    )
    .toBe("true");
  await expect
    .element(page.getByRole("link", { name: nextStep }))
    .toBeVisible();
  expect(document.querySelectorAll("textarea, input")).toHaveLength(0);
});

test("every readiness plugin supports every published size within the host grid", async () => {
  await page.viewport(1440, 1000);
  renderDashboard();
  for (const title of [
    "Environments",
    "System access",
    "Flows",
    "Reports",
    "System Runs",
    "Run history",
  ]) {
    const panel = page.getByRole("region", { name: title, exact: true });
    for (const size of ["2x1", "1x2", "2x2", "1x1"]) {
      await panel.getByRole("combobox").selectOptions(size);
      await expect.element(panel).toHaveAttribute("data-size", size);
      const bounds = panel.element().getBoundingClientRect();
      const gridElement = document.querySelector(".spg-grid");
      if (!gridElement) throw new Error("Spatial grid is missing");
      const grid = gridElement.getBoundingClientRect();
      expect(bounds.left).toBeGreaterThanOrEqual(grid.left);
      expect(bounds.right).toBeLessThanOrEqual(grid.right);
      expect(bounds.top).toBeGreaterThanOrEqual(grid.top);
      expect(bounds.bottom).toBeLessThanOrEqual(grid.bottom);
    }
  }
});

test("narrow and RTL layouts render each real slot once without grid controls or overflow", async () => {
  await page.viewport(390, 844);
  renderDashboard("he");
  await expect
    .element(page.getByRole("link", { name: nextStep }))
    .toBeVisible();
  expect(document.querySelector(".spg-root")).toBeNull();
  expect(document.querySelectorAll("a")).toHaveLength(7);
  expect(document.documentElement.dir).toBe("rtl");
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390);
  await page.viewport(1440, 1000);
  await expect
    .poll(() => document.querySelector(".spg-root")?.getAttribute("dir"))
    .toBe("rtl");
  await page.viewport(390, 844);
  await expect.poll(() => document.querySelector(".spg-root")).toBeNull();
  expect(document.querySelectorAll("a")).toHaveLength(7);
});
