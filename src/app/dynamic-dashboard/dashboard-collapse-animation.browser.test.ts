import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
  remaining,
  scrollFixture,
} from "./dashboard-scroll.browser-test-fixture";

for (const interrupt of [false, true]) {
  test(`height animation retains bottom until ${interrupt ? "upward input" : "completion"}`, async () => {
    const { transcript, stage, agent } = await scrollFixture();
    expect(matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(false);
    // Production currently snaps grid rows. Exercise the legacy height transition
    // separately on the same SDK viewport, without changing product CSS.
    stage.style.gridRow = "2 / 4";
    stage.style.height = `${String(stage.clientHeight)}px`;
    const mutation = new MutationObserver(() => {
      if (stage.dataset.expanded === "false") stage.style.height = "320px";
    });
    mutation.observe(stage, {
      attributes: true,
      attributeFilter: ["data-expanded"],
    });
    const samples: number[] = [];
    const resize = new ResizeObserver(() => {
      if (stage.dataset.expanded === "false")
        samples.push(remaining(transcript));
    });
    resize.observe(transcript);
    try {
      transcript.scrollTop = transcript.scrollHeight;
      await userEvent.wheel(transcript, { delta: { y: 20 } });
      await vi.waitFor(() => {
        expect(samples.length).toBeGreaterThan(2);
      });
      expect(Math.max(...samples), JSON.stringify(samples)).toBeLessThanOrEqual(
        1,
      );
      expect(stage.getAnimations().length).toBeGreaterThan(0);
      if (interrupt) {
        await userEvent.wheel(transcript, { delta: { y: -300 } });
        await vi.waitFor(() => {
          expect(remaining(transcript)).toBeGreaterThan(100);
        });
      }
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
      if (!interrupt) {
        expect(
          Math.max(...samples),
          JSON.stringify(samples),
        ).toBeLessThanOrEqual(1);
        expect(remaining(transcript)).toBeLessThanOrEqual(1);
        await userEvent.wheel(transcript, { delta: { y: -300 } });
      }
      await vi.waitFor(() => {
        expect(remaining(transcript)).toBeGreaterThan(100);
      });
      const top = transcript.scrollTop;
      agent.addMessage({
        id: "after-collapse",
        role: "assistant",
        content: "New answer must not hijack history",
      });
      await expect
        .element(
          page.getByText("New answer must not hijack history", { exact: true }),
        )
        .toBeVisible();
      expect(transcript.scrollTop).toBe(top);
    } finally {
      mutation.disconnect();
      resize.disconnect();
    }
  });
}
