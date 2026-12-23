import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../i18n";
import { AgentSuggestedPrompts } from "../suggested-prompt-list/AgentSuggestedPrompts";
import { activeSystemsPrompt } from "../suggested-prompts/active-systems";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
let composer: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  composer?.remove();
  root = undefined;
  container = undefined;
  composer = undefined;
});

function renderSuggestedPrompts(onSend: () => void) {
  composer = document.createElement("div");
  composer.innerHTML = `
    <textarea aria-label="Message" data-testid="copilot-chat-textarea"></textarea>
    <button data-testid="copilot-send-button" type="button">Send message</button>
  `;
  document.body.append(composer);
  composer.querySelector("button")?.addEventListener("click", onSend);

  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <AgentSuggestedPrompts />
      </I18nProvider>
    </MantineProvider>,
  );
}

test("sends a selected prompt through the agent composer", async () => {
  const send = vi.fn();
  renderSuggestedPrompts(send);

  await page.getByRole("button", { name: activeSystemsPrompt }).click();

  await expect
    .element(page.getByRole("textbox", { name: "Message" }))
    .toHaveValue(activeSystemsPrompt);
  await vi.waitFor(() => {
    expect(send).toHaveBeenCalledOnce();
  });
});
