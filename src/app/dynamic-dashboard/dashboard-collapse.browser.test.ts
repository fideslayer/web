import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
  remaining,
  scrollFixture,
} from "./dashboard-scroll.browser-test-fixture";

for (const input of ["wheel", "End"] as const) {
  test(`${input} keeps the latest answer at bottom through collapse geometry changes`, async () => {
    const { transcript, stage } = await scrollFixture(
      input === "End" ? 1440 : 1000,
      input === "End" ? 1000 : 700,
    );
    expect(matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(false);
    await Promise.all(
      stage.getAnimations().map((animation) => animation.finished),
    );
    const expandedHeight = transcript.clientHeight;
    const samples: number[] = [];
    const observer = new ResizeObserver(() => {
      if (stage.dataset.state === "collapsed")
        samples.push(remaining(transcript));
    });
    observer.observe(transcript);
    const textarea = page.getByTestId("copilot-chat-textarea");
    await textarea.fill("Preserve this draft");
    transcript.scrollTop =
      transcript.scrollHeight - transcript.clientHeight - 20;
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
    });
    if (input === "wheel")
      await userEvent.wheel(transcript, { delta: { y: 40 } });
    else {
      transcript.tabIndex = 0;
      transcript.focus();
      await userEvent.keyboard("{End}");
    }
    await vi.waitFor(() => {
      expect(stage.dataset.state).toBe("collapsed");
    });
    await Promise.all(
      stage.getAnimations().map((animation) => animation.finished),
    );
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
    });
    observer.disconnect();
    expect(transcript.clientHeight).toBeLessThan(expandedHeight);
    expect(samples.length).toBeGreaterThan(0);
    expect(Math.max(...samples), JSON.stringify(samples)).toBeLessThanOrEqual(
      1,
    );
    expect(remaining(transcript)).toBeLessThanOrEqual(1);
    const last = page
      .getByText("Message 39. ".repeat(40).trim(), { exact: true })
      .element();
    expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      transcript.getBoundingClientRect().bottom + 1,
    );
    expect(last.getBoundingClientRect().bottom).toBeGreaterThan(
      transcript.getBoundingClientRect().top,
    );
    await expect.element(textarea).toHaveValue("Preserve this draft");
    await userEvent.wheel(transcript, { delta: { y: -300 } });
    await vi.waitFor(() => {
      expect(stage.dataset.state).toBe("expanded");
    });
    await Promise.all(
      stage.getAnimations().map((animation) => animation.finished),
    );
    expect(remaining(transcript)).toBeGreaterThan(1);
  });
}
