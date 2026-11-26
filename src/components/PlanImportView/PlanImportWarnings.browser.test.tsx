import { expect, test } from "vitest";
import { contrastRatio } from "./plan-import-contrast.browser-test-fixture";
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
  const warningsAlert = requireElement(
    document
      .querySelector(".plan-import-warnings")
      ?.closest(".mantine-Alert-root"),
    "warnings alert",
  );
  const blockerAlert = requireElement(
    findLeaf("Blocked import.").closest(".mantine-Alert-root"),
    "blocker alert",
  );
  expect(
    blockerAlert.compareDocumentPosition(warningsAlert) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
});

function requireElement(element: Element | null | undefined, name: string) {
  if (!(element instanceof HTMLElement)) throw new Error(`Missing ${name}`);
  return element;
}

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
      tooLong: requireElement(tooLongBadges()[0], "Too long badge"),
    };
    const ratios = Object.entries(targets).map(
      ([name, element]) =>
        [name, Number(contrastRatio(element).toFixed(2))] as const,
    );
    expect(
      ratios.filter(([, ratio]) => ratio < 4.5),
      JSON.stringify(ratios),
    ).toEqual([]);
  },
);
