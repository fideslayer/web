import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { SummaryText } from "./SummaryText";
import {
  findPhrase,
  mount,
  renderPhrase,
  unmountHarness,
} from "./evidence-phrase-harness";

afterEach(unmountHarness);

test("hover shows the tooltip with the title and the detail line", async () => {
  renderPhrase();
  const phrase = await findPhrase();

  await userEvent.hover(phrase);

  await expect
    .element(page.getByRole("tooltip"))
    .toHaveTextContent("Step 03 · Onboarding");
});

test("a span without evidence renders as plain text, not a phrase button", async () => {
  mount(
    <SummaryText
      failedFlowIds={[]}
      flows={[]}
      logs={[]}
      manifest={[]}
      runId="run_1"
      spans={[{ text: "Done." }]}
      summary="Done."
      systemId="payments"
    />,
  );

  await expect.element(page.getByText("Done.")).toBeVisible();
  expect(document.querySelector(".evidence-phrase")).toBeNull();
});
