import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
  remaining,
  scrollFixture,
} from "./dashboard-scroll.browser-test-fixture";

test("short non-overflowing SDK history is already at bottom and may collapse", async () => {
  const { agent, transcript, stage } = await scrollFixture();
  agent.setMessages([
    { id: "short", role: "assistant", content: "Short answer" },
  ]);
  await vi.waitFor(() => {
    expect(remaining(transcript)).toBe(0);
  });
  await userEvent.wheel(transcript, { delta: { y: 30 } });
  await vi.waitFor(() => {
    expect(stage.dataset.state).toBe("collapsed");
  });
});

test("streaming content and resize invalidate downward intent before programmatic bottom", async () => {
  const { agent, transcript, stage } = await scrollFixture();
  transcript.dispatchEvent(
    new WheelEvent("wheel", { bubbles: true, deltaY: 30 }),
  );
  agent.addMessage({
    id: "append",
    role: "assistant",
    content: "Streaming append",
  });
  await expect
    .element(page.getByText("Streaming append", { exact: true }))
    .toBeVisible();
  transcript.scrollTop = transcript.scrollHeight;
  await vi.waitFor(() => {
    expect(remaining(transcript)).toBe(0);
  });
  expect(stage.dataset.state).toBe("expanded");
  await userEvent.wheel(transcript, { delta: { y: -100000 } });
  await vi.waitFor(() => {
    expect(transcript.scrollTop).toBe(0);
  });
  transcript.dispatchEvent(
    new WheelEvent("wheel", { bubbles: true, deltaY: 30 }),
  );
  await page.viewport(1000, 850);
  transcript.scrollTop = transcript.scrollHeight;
  await vi.waitFor(() => {
    expect(remaining(transcript)).toBe(0);
  });
  expect(stage.dataset.state).toBe("expanded");
});

test("touch direction uses actual transcript bottom and zoom wheels do not collapse", async () => {
  const { transcript, stage } = await scrollFixture();
  const touch = (type: string, y: number) => {
    transcript.dispatchEvent(
      new TouchEvent(type, {
        bubbles: true,
        touches: [new Touch({ identifier: 1, target: transcript, clientY: y })],
      }),
    );
  };
  touch("touchstart", 200);
  touch("touchmove", 160);
  expect(stage.dataset.state).toBe("expanded");
  transcript.dispatchEvent(new TouchEvent("touchcancel", { bubbles: true }));
  transcript.scrollTop = transcript.scrollHeight;
  transcript.dispatchEvent(
    new WheelEvent("wheel", { bubbles: true, deltaY: 50, ctrlKey: true }),
  );
  expect(stage.dataset.state).toBe("expanded");
  touch("touchstart", 200);
  touch("touchmove", 160);
  await vi.waitFor(() => {
    expect(stage.dataset.state).toBe("collapsed");
  });
});
