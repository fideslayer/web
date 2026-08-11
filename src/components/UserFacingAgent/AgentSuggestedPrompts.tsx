import { Button } from "@mantine/core";
import { useTranslation } from "../../i18n";

const SUGGESTED_PROMPTS = [
  "Where are my active Systems?",
  "Show me the latest Run review",
  "What Evidence needs attention?",
];

function sendAgentPrompt(prompt: string) {
  const textarea = document.querySelector<HTMLTextAreaElement>(
    '[data-testid="copilot-chat-textarea"]',
  );
  if (!textarea) return;

  const valueSetter = Object.getOwnPropertyDescriptor(
    HTMLTextAreaElement.prototype,
    "value",
  )?.set;
  valueSetter?.call(textarea, prompt);
  textarea.dispatchEvent(new Event("input", { bubbles: true }));
  textarea.focus();

  window.setTimeout(() => {
    document
      .querySelector<HTMLButtonElement>('[data-testid="copilot-send-button"]')
      ?.click();
  }, 0);
}

export function AgentSuggestedPrompts() {
  const { t } = useTranslation();

  return (
    <div
      className="user-facing-agent-suggestions"
      aria-label={t("agent.suggestions.aria")}
    >
      <p>{t("agent.suggestions.prompt")}</p>
      <div className="user-facing-agent-suggestion-list">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <Button
            className="user-facing-agent-suggestion"
            key={prompt}
            onClick={() => sendAgentPrompt(prompt)}
            radius="xl"
            size="compact-xs"
            type="button"
            variant="default"
          >
            {prompt}
          </Button>
        ))}
      </div>
    </div>
  );
}
