import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import {
  remaining,
  scrollFixture,
} from "./dashboard-scroll.browser-test-fixture";

// Chromium can fire the final scrollend before the last scroll event of the same
// gesture. These tests dispatch that order directly, so they do not depend on
// the browser's smooth-scroll timing.

function keyDown(node: HTMLElement, key: string) {
  node.dispatchEvent(
    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
  );
}

function scrollEnd(node: HTMLElement) {
  node.dispatchEvent(new Event("scrollend", { bubbles: true }));
}

test("End gesture collapses when scrollend arrives before the final bottom scroll", async () => {
  const { transcript, stage } = await scrollFixture();
  await userEvent.wheel(transcript, { delta: { y: -100 } });
  transcript.tabIndex = 0;
  transcript.focus();
  expect(remaining(transcript)).toBeGreaterThan(1);

  keyDown(transcript, "End");
  transcript.scrollTop = transcript.scrollHeight;
  // Dispatch scrollend synchronously, before the queued scroll event runs.
  scrollEnd(transcript);

  await vi.waitFor(() => {
    expect(stage.dataset.state).toBe("collapsed");
  });
});

test("scrollend away from the bottom does not collapse", async () => {
  const { transcript, stage } = await scrollFixture();
  await userEvent.wheel(transcript, { delta: { y: -100 } });
  transcript.tabIndex = 0;
  transcript.focus();

  keyDown(transcript, "End");
  transcript.scrollTop = Math.floor(transcript.scrollHeight / 2);
  scrollEnd(transcript);

  await new Promise((resolve) => setTimeout(resolve, 400));
  expect(stage.dataset.state).toBe("expanded");
});

test("upward wheel at the bottom does not collapse", async () => {
  const { transcript, stage } = await scrollFixture();
  transcript.scrollTop = transcript.scrollHeight;
  await vi.waitFor(() => {
    expect(remaining(transcript)).toBeLessThanOrEqual(1);
  });

  await userEvent.wheel(transcript, { delta: { y: -300 } });
  scrollEnd(transcript);

  await new Promise((resolve) => setTimeout(resolve, 400));
  expect(stage.dataset.state).toBe("expanded");
});
