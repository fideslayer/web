import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { I18nProvider } from "../../../i18n";
import { ReleaseDecisionPanel } from "./ReleaseDecisionPanel";
import type { ReviewDecision } from "../reportResult";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

function ReleaseDecisionFixture({
  onDecide,
}: {
  onDecide: (decision: ReviewDecision) => void;
}) {
  const [note, setNote] = useState("");

  return (
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <ReleaseDecisionPanel
          decision={null}
          error={null}
          note={note}
          onDecide={onDecide}
          reviewedAt={null}
          reviewNote={null}
          setNote={setNote}
        />
      </I18nProvider>
    </MantineProvider>
  );
}

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

test("requires a review note before recording a blocked release", async () => {
  const decide = vi.fn();
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(<ReleaseDecisionFixture onDecide={decide} />);

  const block = page.getByRole("button", { name: "blocked" });
  await expect.element(block).toBeDisabled();

  const note = page.getByRole("textbox", { name: "Human review note" });
  await userEvent.click(note);
  await userEvent.keyboard("Evidence is incomplete.");

  await expect.element(block).toBeEnabled();
  await block.click();

  expect(decide).toHaveBeenCalledExactlyOnceWith("block");
});
