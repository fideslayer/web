import { bestEffort } from "../browser-telemetry";
import { assistantElements, createDomBaseline } from "./browser-dom-baseline";
import type { BrowserDomScope } from "../browser-dom-scope";

/** Observe only registered roots owned by the concrete SDK agent rendering this chat. */
export function watchAssistantReceipt(
  messageIds: Set<string>,
  received: () => void,
  scope: BrowserDomScope,
  changed = createDomBaseline(scope.roots, messageIds),
) {
  let active = true;
  const check = () =>
    bestEffort(() => {
      if (!active) return;
      for (const element of assistantElements(scope.roots)) {
        if (
          element.isConnected &&
          messageIds.has(element.getAttribute("data-message-id") ?? "") &&
          (element.firstElementChild?.childNodes.length ?? 0) > 0 &&
          changed(element)
        ) {
          received();
          break;
        }
      }
    });
  const observer = new MutationObserver(check);
  let observing = false;
  const observe = () => {
    if (observing) observer.disconnect();
    observing = true;
    for (const root of scope.roots)
      observer.observe(root, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    queueMicrotask(check);
  };
  scope.listeners.add(observe);
  observe();
  return () => {
    active = false;
    scope.listeners.delete(observe);
    observer.disconnect();
  };
}
