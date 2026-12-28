import { expect, test, vi } from "vitest";
import { I18nProvider } from "../../../../../i18n";
import { DynamicDashboardGrid } from "../../../DynamicDashboardGrid";
import type { FourActionsDashboardBlock } from "../../../state/dashboard-state";
import { labels, renderFourActions } from "./four-actions.browser-test-fixture";

test("mounts titleless and edge to edge in the dashboard grid", async () => {
  const block: FourActionsDashboardBlock = {
    id: "four-actions-1",
    type: "four-actions",
    home: "12",
    title: "Next step",
    actions: [
      { label: "Plan" },
      { label: "Build" },
      { label: "Review" },
      { label: "Ship" },
    ],
  };
  const view = renderFourActions(
    <I18nProvider initialLocale="en">
      <div style={{ height: 900, width: 1280 }}>
        <DynamicDashboardGrid blocks={[block]}>
          <span />
        </DynamicDashboardGrid>
      </div>
    </I18nProvider>,
  );
  await vi.waitFor(() =>
    expect(
      view
        .buttons()
        .filter(({ textContent }) =>
          new Set<string>(labels).has(textContent ?? ""),
        ),
    ).toHaveLength(4),
  );
  const panel = document.querySelector<HTMLElement>(
    '[data-plugin-id="four-actions-1"]',
  );
  expect(panel?.getAttribute("aria-label")).toBe("Next step");
  const header = panel?.querySelector<HTMLElement>(".spg-plugin-header");
  expect(header && getComputedStyle(header).display).toBe("none");
  expect(panel?.textContent).not.toContain("Next step");
  const body = panel
    ?.querySelector<HTMLElement>(".spg-plugin-body")
    ?.getBoundingClientRect();
  const grid = panel
    ?.querySelector<HTMLElement>(".dashboard-four-actions")
    ?.getBoundingClientRect();
  expect(body && grid).toBeTruthy();
  expect(Math.abs((grid?.width ?? 0) - (body?.width ?? 0))).toBeLessThanOrEqual(
    1,
  );
  expect(
    Math.abs((grid?.height ?? 0) - (body?.height ?? 0)),
  ).toBeLessThanOrEqual(1);
});
