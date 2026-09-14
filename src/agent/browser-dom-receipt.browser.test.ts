import { expect, test, vi } from "vitest";
import { watchAssistantReceipt } from "./browser-dom-receipt";

function message(id: string) {
  const element = document.createElement("div");
  element.dataset.testid = "copilot-assistant-message";
  element.dataset.messageId = id;
  const content = document.createElement("div");
  element.append(content);
  return { element, content };
}

test("only matching committed content inside the assistant region counts; disconnect cancels queued checks", async () => {
  const region = document.createElement("div");
  region.className = "user-facing-agent-chat";
  const outside = message("own");
  outside.content.append(document.createElement("p"));
  const old = message("previous");
  old.content.append(document.createElement("p"));
  const own = message("own");
  region.append(old.element, own.element);
  document.body.append(outside.element, region);
  const received = vi.fn();
  const disconnect = watchAssistantReceipt(new Set(["own"]), received);
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(received).not.toHaveBeenCalled();
  own.content.append(document.createElement("p"));
  await vi.waitFor(() => expect(received).toHaveBeenCalledOnce());
  disconnect();
  received.mockClear();
  own.content.append(document.createElement("p"));
  const queuedDisconnect = watchAssistantReceipt(new Set(["own"]), received);
  queuedDisconnect();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(received).not.toHaveBeenCalled();
  outside.element.remove();
  region.remove();
});
