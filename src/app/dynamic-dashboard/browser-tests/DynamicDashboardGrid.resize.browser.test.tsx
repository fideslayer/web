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

function renderDashboard() {
  root?.render(
    <I18nProvider initialLocale="he">
      <DynamicDashboardGrid
        blocks={[{ id: "clock", type: "clock", home: "11" }]}
      >
        <input aria-label={draftLabel} />
      </DynamicDashboardGrid>
    </I18nProvider>,
  );
}

function requiredElement(selector: string) {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Missing ${selector}`);
  return element;
}

async function resize(width: number, height: number) {
  await page.viewport(width, height);
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        resolve();
      });
    });
  });
}

async function expectAccessibleStage() {
  await expect
    .poll(() => {
      const stage = requiredElement(".spg-stage").getBoundingClientRect();
      const viewport = requiredElement(
        ".dashboard-viewport",
      ).getBoundingClientRect();
      return (
        stage.left >= viewport.left - 1 && stage.right <= viewport.right + 1
      );
    })
    .toBe(true);
  for (const selector of [
    "input",
    ".spg-stage-lock",
    ".spg-stage-actions button[aria-expanded]",
  ]) {
    const element = requiredElement(selector);
    const bounds = element.getBoundingClientRect();
    expect(
      element.contains(
        document.elementFromPoint(
          bounds.left + bounds.width / 2,
          bounds.top + bounds.height / 2,
        ),
      ),
    ).toBe(true);
  }
}

test("resize keeps the mounted agent centered without overriding clock browsing", async () => {
  await resize(1440, 1000);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  renderDashboard();
  const draft = page.getByRole("textbox", { name: "Draft" });
  await expect.element(draft).toBeVisible();
  await draft.fill("Keep my draft across resize");
  const original = draft.element();
  const stage = requiredElement(".spg-stage");
  const clock = requiredElement(".spg-plugin");
  const clockPosition = clock.getAttribute("style");
  await expectAccessibleStage();
  await resize(390, 1000);
  await expectAccessibleStage();
  await resize(430, 1000);
  await expectAccessibleStage();

  const viewport = requiredElement(".dashboard-viewport");
  viewport.scrollLeft = 40;
  await new Promise<void>((resolve) => {
    viewport.addEventListener(
      "scroll",
      () => {
        resolve();
      },
      { once: true },
    );
  });
  renderDashboard();
  await resize(430, 900);
  expect(viewport.scrollLeft).toBe(40);
  await resize(410, 900);
  expect(viewport.scrollLeft).toBe(40);

  await resize(1440, 1000);
  await expectAccessibleStage();
  expect(draft.element()).toBe(original);
  expect(requiredElement(".spg-stage")).toBe(stage);
  expect(requiredElement(".spg-plugin")).toBe(clock);
  expect(clock.getAttribute("style")).toBe(clockPosition);
  await expect.element(draft).toHaveValue("Keep my draft across resize");
  await resize(390, 1000);
  await expectAccessibleStage();
});
