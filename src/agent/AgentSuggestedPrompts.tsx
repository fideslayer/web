const SUGGESTED_PROMPTS = [
  "Where are my active Systems?",
  "Show me the latest Run review",
  "What Evidence needs attention?",
];

function fillAgentComposer(prompt: string) {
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
}

export function AgentSuggestedPrompts() {
  return (
    <div className="user-facing-agent-suggestions" aria-label="Suggested agent questions">
      <p>Try asking</p>
      <div className="user-facing-agent-suggestion-list">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="user-facing-agent-suggestion"
            onClick={() => fillAgentComposer(prompt)}
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
