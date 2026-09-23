import "@mantine/core/styles.css";
import "../../../../../design-system/build/css/themes.css";
import "../../../../styles.css";
import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { act } from "react";
import { page } from "vitest/browser";
import { afterEach, describe, expect, test } from "vitest";
import { GridFixture } from "./WorkspaceSystemsGrid.stories";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container?.remove();
});

function mount(colorScheme: "light" | "dark", locale: "en" | "he" = "en") {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => {
    root?.render(
      <MantineProvider defaultColorScheme={colorScheme}>
        <GridFixture locale={locale} />
      </MantineProvider>,
    );
  });
}

async function selectFirstSystem() {
  const select = container?.querySelector(".workspace-systems-selector select");
  if (!(select instanceof HTMLSelectElement))
    throw new Error("Missing system selector");
  await page
    .getByRole("combobox", { name: "Systems in this workspace", exact: true })
    .selectOptions("fixture-orders");
  return container?.querySelector(".workspace-systems-selector");
}

describe.each([390, 1000])(
  "compact selector at %ipx picks up the selected accent in light and dark",
  (width) => {
    test.each(["light", "dark"] as const)("%s scheme", async (scheme) => {
      await page.viewport(width, 700);
      mount(scheme);
      const wrapper = container?.querySelector(".workspace-systems-selector");
      if (!(wrapper instanceof HTMLElement))
        throw new Error("Missing system selector wrapper");
      expect(getComputedStyle(wrapper).boxShadow).toBe("none");
      const selected = await selectFirstSystem();
      if (!(selected instanceof HTMLElement))
        throw new Error("Missing selected system wrapper");
      await expect
        .poll(() =>
          selected.classList.contains("workspace-systems-selector--selected"),
        )
        .toBe(true);
      expect(getComputedStyle(selected).boxShadow).not.toBe("none");
    });
  },
);

test("header renders the full context cue and the workspace identity on one row without clipping the compact cell", async () => {
  await page.viewport(1000, 700);
  mount("light");
  const kicker = container?.querySelector(".workspace-systems-kicker");
  const identity = container?.querySelector(".workspace-systems-identity");
  expect(kicker?.textContent).toBe("Context");
  expect(identity?.textContent).toBe("Fixture · Commerce");
  const select = container?.querySelector(".workspace-systems-selector select");
  const frame = select?.closest(".spg-plugin");
  expect(select).not.toBeNull();
  expect(frame).not.toBeNull();
  if (select && frame) {
    const bounds = select.getBoundingClientRect();
    const outer = frame.getBoundingClientRect();
    expect(bounds.top).toBeGreaterThanOrEqual(outer.top);
    expect(bounds.bottom).toBeLessThanOrEqual(outer.bottom);
  }
});

test("Hebrew locale renders the compact selector in an RTL panel", () => {
  mount("light", "he");
  const panel = container?.querySelector(".workspace-systems-panel");
  expect(panel?.closest("[dir]")?.getAttribute("dir")).toBe("rtl");
  const select = container?.querySelector(".workspace-systems-selector select");
  expect(select).not.toBeNull();
});
