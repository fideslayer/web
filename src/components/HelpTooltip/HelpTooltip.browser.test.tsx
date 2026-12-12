import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { HelpTooltip } from "./HelpTooltip";

const helpLabel = "Evidence bundle help";
const helpText =
  "Review the Report answers, captured screenshots, traces, and logs before deciding.";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

test("reveals contextual help through its accessible trigger", async () => {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <HelpTooltip label={helpLabel}>{helpText}</HelpTooltip>
    </MantineProvider>,
  );

  const trigger = page.getByRole("button", { name: helpLabel });
  await userEvent.hover(trigger);

  const tooltip = page.getByRole("tooltip");
  await expect.element(tooltip).toHaveTextContent(helpText);
});
