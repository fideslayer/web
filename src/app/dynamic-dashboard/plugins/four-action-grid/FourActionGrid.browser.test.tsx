import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { createFourActionGridPlugin, FourActionGrid } from "../index";

const actions = [
  { id: "plan", label: "Plan" },
  { id: "build", label: "Build" },
  { id: "review", label: "Review" },
  { id: "share", label: "Share" },
] as const;

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
});

test("renders four equally actionable regions and reports the selected action", () => {
  const onAction = vi.fn();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => {
    root?.render(<FourActionGrid actions={actions} onAction={onAction} />);
  });
  const buttons = container.querySelectorAll("button");
  expect(buttons).toHaveLength(4);
  expect([...buttons].map(({ textContent }) => textContent)).toEqual([
    "Plan",
    "Build",
    "Review",
    "Share",
  ]);
  act(() => buttons[1]?.click());
  expect(onAction).toHaveBeenCalledWith("build");
});

test("the exported factory accepts consumer-defined actions without app state", () => {
  const plugin = createFourActionGridPlugin({
    id: "generic-actions",
    home: "11",
    ariaLabel: "Generic actions",
    actions,
  });
  expect(plugin).toMatchObject({
    id: "generic-actions",
    title: "Generic actions",
    home: "11",
    allowedSizes: ["1x1"],
  });
});
