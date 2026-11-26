import { expect, test } from "vitest";
import {
  backgroundBehind,
  contrastRatio,
} from "./plan-import-contrast.browser-test-fixture";
import {
  budgetWarning,
  plan,
  counterBadge,
  findLeaf,
  render,
  renderReady,
  tooLongBadges,
  warningsTitle,
} from "./plan-import-view.browser-test-fixture";

test("Warnings counter is neutral at zero and warned above zero", async () => {
  await renderReady({ ...plan, warnings: [budgetWarning] });
  expect(counterBadge().textContent).toBe("1");
  const warned = getComputedStyle(counterBadge()).backgroundColor;
  expect(findLeaf(warningsTitle)).toBeTruthy();

  await renderReady(plan);
  expect(counterBadge().textContent).toBe("0");
  expect(getComputedStyle(counterBadge()).backgroundColor).not.toBe(warned);
  expect(document.body.textContent).not.toContain(warningsTitle);
});

test("a plan without warnings renders no alert and no Too long badge", async () => {
  await renderReady(plan);
  expect(document.querySelector(".plan-import-warnings")).toBeNull();
  expect(tooLongBadges()).toHaveLength(0);
});

test("Too long marks only the System whose Flow exceeds the budget", async () => {
  await renderReady({
    ...plan,
    flows: [
      {
        name: "Pay",
        systemName: "Checkout System",
        instructions: "Pay.",
        status: "update",
      },
      {
        name: "Pay",
        systemName: "Accounts System",
        instructions: "Pay.",
        status: "add",
      },
    ],
    warnings: [budgetWarning],
  });
  const badges = tooLongBadges();
  expect(badges).toHaveLength(1);
  expect(badges[0]?.closest(".plan-import-entry")?.textContent).toContain(
    "Checkout System",
  );
});

test("warnings render after the blocker alerts", async () => {
  await renderReady({
    ...plan,
    blockers: [
      {
        code: "blocked",
        message: "Blocked import.",
        resource_type: "flow",
        resource_key: "Pay",
      },
    ],
    warnings: [budgetWarning],
  });
  const warningsAlert = document
    .querySelector(".plan-import-warnings")
    ?.closest(".mantine-Alert-root");
  const blockerAlert = findLeaf("Blocked import.").closest(
    ".mantine-Alert-root",
  );
  expect(warningsAlert).toBeTruthy();
  expect(blockerAlert).toBeTruthy();
  expect(
    (blockerAlert as Node).compareDocumentPosition(warningsAlert as Node) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
});

test.each(["light", "dark"] as const)(
  "warning text, counter, and Too long badge meet WCAG AA contrast in %s",
  async (colorScheme) => {
    await renderReady(
      { ...plan, warnings: [budgetWarning] },
      undefined,
      undefined,
      colorScheme,
    );
    const targets = {
      alertTitle: findLeaf(warningsTitle),
      alertLine: findLeaf("Checkout System · Pay: 25/20 lines"),
      alertMessage: findLeaf(budgetWarning.message),
      counter: counterBadge(),
      tooLong: tooLongBadges()[0] as HTMLElement,
    };
    const ratios = Object.entries(targets).map(([name, element]) => [
      name,
      Number(contrastRatio(element).toFixed(2)),
      getComputedStyle(element).color,
      JSON.stringify(backgroundBehind(element)),
    ]);
    const summaryBackground = getComputedStyle(
      document.querySelector(".plan-import-summary") as Element,
    ).backgroundColor;
    expect(
      ratios.filter(([, ratio]) => (ratio as number) < 4.5),
      JSON.stringify(ratios) + " summary=" + summaryBackground,
    ).toEqual([]);
  },
);
