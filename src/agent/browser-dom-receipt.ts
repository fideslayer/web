import { bestEffort } from "./browser-telemetry";

/** Inspect structural matches only, in the product's assistant region after DOM commit. */
export function watchAssistantReceipt(
  messageIds: Set<string>,
  received: () => void,
) {
  let active = true;
  const check = () =>
    bestEffort(() => {
      if (!active) return;
      const matches = document.querySelectorAll(
        '.user-facing-agent-chat [data-testid="copilot-assistant-message"], ' +
          '.agent-assistant-chat [data-testid="copilot-assistant-message"]',
      );
      for (const element of matches) {
        // IDs are compared locally, never exported or interpolated into selectors.
        if (
          messageIds.has(element.getAttribute("data-message-id") ?? "") &&
          (element.firstElementChild?.childNodes.length ?? 0) > 0
        ) {
          received();
          break;
        }
      }
    });
  const observer = new MutationObserver(check);
  // Requery every current surface, including mounts/replacements, until run cleanup.
  observer.observe(document.body, { childList: true, subtree: true });
  queueMicrotask(check);
  return () => {
    active = false;
    observer.disconnect();
  };
}
