import { Button } from "@mantine/core";
import { useTranslation } from "../../../i18n";
import { activeSystemsPrompt } from "../suggested-prompts/active-systems";
import { evidenceNeedingAttentionPrompt } from "../suggested-prompts/evidence-needing-attention";
import { latestRunReviewPrompt } from "../suggested-prompts/latest-run-review";

// screenshot-policy: nonvisual-prompt-extraction — source-only extraction; rendered strings unchanged.
const SUGGESTED_PROMPTS = [
  activeSystemsPrompt,
  latestRunReviewPrompt,
  evidenceNeedingAttentionPrompt,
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
