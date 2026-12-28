import "../../../../../../../../../design-system/build/css/themes.css";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import type { RunStepResult } from "../../../../../../../../apiTypes";
import { I18nProvider } from "../../../../../../../../i18n";
import { FlowSteps } from "./FlowSteps";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  window.history.replaceState(null, "", window.location.pathname);
  window.scrollTo(0, 0);
});

const steps = Array.from({ length: 60 }, (_, index): RunStepResult => ({
  key: `step-${index}`,
  status: "passed",
  duration_ms: 100,
}));

function renderSteps() {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <I18nProvider initialLocale="en">
      <FlowSteps steps={steps} />
    </I18nProvider>,
  );
}

test("scrolls to the step named by the URL hash once the steps mount", async () => {
  window.history.replaceState(null, "", "#step-45");
  renderSteps();

  await expect
    .poll(() => document.getElementById("step-45")?.getBoundingClientRect().top)
    .toBeLessThan(window.innerHeight);
  expect(window.scrollY).toBeGreaterThan(0);
});

test("stays at the top when the URL has no hash", async () => {
  renderSteps();

  await expect
    .poll(() => document.getElementById("step-45") !== null)
    .toBe(true);
  expect(window.scrollY).toBe(0);
});
