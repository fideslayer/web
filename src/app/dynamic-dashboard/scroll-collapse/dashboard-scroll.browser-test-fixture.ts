import { expect, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { renderAgent } from "../../../components/UserFacingAgent/new-thread.browser-test-fixture";

export async function scrollFixture(width = 1000, height = 700) {
  await page.viewport(width, height);
  const agent = renderAgent("dynamic-dashboard");
  await expect.element(page.getByTestId("copilot-chat-textarea")).toBeVisible();
  await page.getByRole("button", { name: "Expand ↗", exact: true }).click();
  agent.setMessages(
    Array.from({ length: 40 }, (_, index) => ({
      id: `history-${String(index)}`,
      role: "assistant",
      content: `Message ${String(index)}. `.repeat(40),
    })),
  );
  const content = page.getByTestId("copilot-scroll-content");
  await expect.element(content).toBeVisible();
  const element = content.element();
  if (!(element instanceof HTMLElement)) throw new Error("Missing SDK content");
  let node: HTMLElement | null = element;

  while (
    node &&
    !(
      /auto|scroll/.test(getComputedStyle(node).overflowY) &&
      node.scrollHeight > node.clientHeight
    )
  ) {
    node = node.parentElement;
  }
  if (!node) throw new Error("Missing native SDK scroll viewport");
  const transcript = node;
  const stage = document.querySelector<HTMLElement>(".spg-stage");
  if (!stage) throw new Error("Missing stage");
  await vi.waitFor(() => {
    expect(transcript.scrollHeight).toBeGreaterThan(
      transcript.clientHeight + 500,
    );
  });
  await expect
    .element(page.getByText("Message 39. ".repeat(40).trim(), { exact: true }))
    .toBeVisible();
  await userEvent.wheel(transcript, { delta: { y: -100000 } });
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        resolve();
      });
    });
  });
  transcript.scrollTop = 0;
  await vi.waitFor(() => {
    expect(transcript.scrollTop).toBe(0);
  });
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        resolve();
      });
    });
  });
  return { agent, transcript, stage };
}

export function remaining(node: HTMLElement) {
  return node.scrollHeight - node.clientHeight - node.scrollTop;
}
