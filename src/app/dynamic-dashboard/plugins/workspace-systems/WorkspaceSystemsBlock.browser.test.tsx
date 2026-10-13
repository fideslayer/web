import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { act } from "react";
import { userEvent } from "vitest/browser";
import { afterEach, expect, test, vi } from "vitest";
import { I18nProvider } from "../../../../i18n";
import type { Locale } from "../../../../i18n/translation";
import {
  WorkspaceSystemsBlock,
  type WorkspaceSystemsBlockProps,
} from "./WorkspaceSystemsBlock";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container?.remove();
});
const systems = [
  { id: "a", name: "Alpha" },
  { id: "b", name: "Beta" },
];
function render(
  props: Partial<WorkspaceSystemsBlockProps>,
  locale: Locale = "en",
) {
  act(() => {
    root?.unmount();
  });
  container?.remove();
  const handlers = { onSelect: vi.fn(), onClear: vi.fn(), onRetry: vi.fn() };
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => {
    root?.render(
      <MantineProvider>
        <I18nProvider initialLocale={locale}>
          <WorkspaceSystemsBlock
            status="success"
            systems={systems}
            selectedSystemId={null}
            {...handlers}
            {...props}
          />
        </I18nProvider>
      </MantineProvider>,
    );
  });
  return handlers;
}
const text = () =>
  container?.querySelector(".workspace-systems")?.textContent ?? "";
const buttons = () => [...(container?.querySelectorAll("button") ?? [])];

test("loading, error with retry, and empty states use translated copy", () => {
  render({ status: "loading", systems: [] });
  expect(container?.querySelector('[role="status"]')?.textContent).toContain(
    "Loading systems",
  );
  const { onRetry } = render({ status: "error", systems: [] });
  expect(container?.querySelector('[role="alert"]')).not.toBeNull();
  act(() => buttons()[0].click());
  expect(onRetry).toHaveBeenCalledOnce();
  render({ systems: [] }, "es");
  expect(text()).toBe("Este workspace todavía no tiene sistemas.");
});

test("marks the selected system, selects by keyboard-native buttons, and clears", async () => {
  const { onSelect, onClear } = render({ selectedSystemId: "b" });
  const [alpha, beta, clear] = buttons();
  expect(alpha.getAttribute("aria-pressed")).toBe("false");
  expect(beta.getAttribute("aria-pressed")).toBe("true");
  expect(beta.textContent).toContain("Selected");
  expect(text()).toContain("The assistant is using Beta as context.");
  expect(alpha.tabIndex).toBe(0);
  alpha.focus();
  await userEvent.keyboard("{Enter}");
  expect(onSelect).toHaveBeenCalledWith("a");
  clear.focus();
  await userEvent.keyboard(" ");
  expect(onClear).toHaveBeenCalledOnce();
});

test("without a selection it explains workspace-level context and offers no clear", () => {
  render({});
  expect(text()).toContain("workspace-level context");
  expect(buttons()).toHaveLength(2);
});

test("filters systems, reports result counts, and clears a no-match search", async () => {
  render({ selectedSystemId: "b" });
  const search = container?.querySelector<HTMLInputElement>("input");
  expect(search).toBeDefined();
  await userEvent.fill(search!, "alpha");
  expect(text()).toContain("Showing 1 of 2 systems");
  expect(buttons().map((button) => button.textContent)).toEqual([
    "Clear search",
    "Alpha",
    "Clear selection",
  ]);
  await userEvent.fill(search!, "missing");
  expect(text()).toContain("No systems match your search.");
  const reset = buttons().find(
    (button) => button.textContent === "Clear search",
  );
  expect(reset).toBeDefined();
  await userEvent.click(reset!);
  expect(text()).toContain("Showing 2 of 2 systems");
  expect(text()).toContain("The assistant is using Beta as context.");
});

test.each(["he", "hi"] as const)("renders %s labels", (locale) => {
  render({ selectedSystemId: "a" }, locale);
  expect(buttons()[0].getAttribute("aria-label")).toContain("Alpha");
  expect(buttons()[0].getAttribute("aria-label")).not.toContain("Use");
});
