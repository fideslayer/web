import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../i18n";
import { DynamicDashboardGrid } from "../DynamicDashboardGrid";

const draftLabel = "Draft";
let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;
afterEach(() => {
  root?.unmount();
  container?.remove();
});

test.each([1440, 390])(
  "%s: empty RTL stage expands, pins and preserves its child",
  async (width) => {
    await page.viewport(width, 1000);
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    root.render(
      <I18nProvider initialLocale="he">
        <DynamicDashboardGrid>
          <input aria-label={draftLabel} />
        </DynamicDashboardGrid>
      </I18nProvider>,
    );
    const draft = page.getByRole("textbox", { name: "Draft" });
    await expect.element(draft).toBeVisible();
    await draft.fill("Keep my draft");
    const original = draft.element();
    expect(document.querySelectorAll(".spg-plugin")).toHaveLength(0);
    await expect.element(page.getByRole("log")).not.toBeInTheDocument();
    await page.getByRole("button", { name: "Expand ↗", exact: true }).click();
    await expect
      .poll(() =>
        document.querySelector(".spg-stage")?.getAttribute("data-state"),
      )
      .toBe("expanded");
    const lock = document.querySelector<HTMLButtonElement>(".spg-stage-lock");
    if (!lock) throw new Error("Missing pin control");
    lock.click();
    await expect.poll(() => lock.getAttribute("aria-pressed")).toBe("true");
    await expect
      .element(page.getByRole("button", { name: "Collapse ↙", exact: true }))
      .toHaveAttribute("aria-disabled", "true");
    expect(
      document.querySelector(".spg-stage")?.getAttribute("data-state"),
    ).toBe("expanded");
    lock.click();
    await expect.poll(() => lock.getAttribute("aria-pressed")).toBe("false");
    await page.getByRole("button", { name: "Collapse ↙", exact: true }).click();
    await expect
      .poll(() =>
        document.querySelector(".spg-stage")?.getAttribute("data-state"),
      )
      .toBe("collapsed");
    expect(draft.element()).toBe(original);
    await expect.element(draft).toHaveValue("Keep my draft");
    expect(document.querySelector(".spg-root")?.getAttribute("dir")).toBe(
      "rtl",
    );
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width);
  },
);

test("gives each clock section its configured or local timezone label", async () => {
  await page.viewport(1440, 1000);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <I18nProvider initialLocale="en">
      <DynamicDashboardGrid
        blocks={[
          { id: "utc", type: "clock", home: "11", timeZone: "UTC" },
          { id: "local", type: "clock", home: "12" },
        ]}
      >
        <input aria-label={draftLabel} />
      </DynamicDashboardGrid>
    </I18nProvider>,
  );
  await expect
    .poll(() =>
      [...document.querySelectorAll<HTMLElement>(".spg-plugin")].map(
        (plugin) => plugin.ariaLabel,
      ),
    )
    .toEqual(["Clock · UTC", "Clock · Local time"]);
});
