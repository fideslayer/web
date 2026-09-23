import { MantineProvider } from "@mantine/core";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { I18nProvider } from "../../../../i18n";
import { QuickActionsBlock } from "./QuickActionsBlock";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
});

test("renders four labeled actions and reports the selected action", () => {
  const onAction = vi.fn();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => {
    root?.render(
      <MantineProvider>
        <I18nProvider initialLocale="en">
          <QuickActionsBlock onAction={onAction} />
        </I18nProvider>
      </MantineProvider>,
    );
  });
  const buttons = container.querySelectorAll("button");
  expect(buttons).toHaveLength(4);
  expect([...buttons].map(({ textContent }) => textContent)).toEqual([
    "Create flow",
    "Run system",
    "Reports",
    "Runs",
  ]);
  act(() => buttons[1]?.click());
  expect(onAction).toHaveBeenCalledWith("run-system");
});
