import { Button } from "@mantine/core";
import { useTranslation } from "../../i18n";
import type { TranslationKey } from "../../i18n";

// screenshot-policy: nonvisual-prompt-extraction — source-only extraction; rendered strings unchanged.
const SUGGESTED_PROMPTS: TranslationKey[] = [
  "agent.suggestions.activeSystems",
  "agent.suggestions.latestRunReview",
  "agent.suggestions.evidenceAttention",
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
        {SUGGESTED_PROMPTS.map((promptKey) => (
          <Button
            className="user-facing-agent-suggestion"
            key={promptKey}
            onClick={() => {
              sendAgentPrompt(t(promptKey));
            }}
            radius="xl"
            size="compact-xs"
            type="button"
            variant="default"
          >
            {t(promptKey)}
          </Button>
        ))}
      </div>
    </div>
  );
}
