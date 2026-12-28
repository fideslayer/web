import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
  remaining,
  scrollFixture,
} from "./dashboard-scroll.browser-test-fixture";

test("native wheel stays expanded above bottom and collapses on the first scroll reaching bottom", async () => {
  const { transcript, stage } = await scrollFixture();
  await userEvent.wheel(transcript, { delta: { y: 300 } });
  expect(stage.dataset.state).toBe("expanded");
  await vi.waitFor(() => {
    expect(transcript.scrollTop).toBe(300);
  });
  expect(remaining(transcript)).toBeGreaterThan(1);
  expect(stage.dataset.state).toBe("expanded");
  transcript.scrollTop = transcript.scrollHeight - transcript.clientHeight - 40;
  await userEvent.wheel(transcript, { delta: { y: 20 } });
  await vi.waitFor(() => {
    expect(remaining(transcript)).toBeLessThan(40);
  });
  expect(remaining(transcript)).toBeGreaterThan(1);
  expect(stage.dataset.state).toBe("expanded");
  await userEvent.wheel(transcript, { delta: { y: 30 } });
  await vi.waitFor(() => {
    expect(
      stage.dataset.state,
      `remaining=${String(remaining(transcript))} top=${String(transcript.scrollTop)}`,
    ).toBe("collapsed");
  });
  await userEvent.wheel(transcript, { delta: { y: -300 } });
  await vi.waitFor(() => {
    expect(stage.dataset.state).toBe("expanded");
  });
});

test("header and composer wheels neither collapse nor authorize subsequent programmatic scrolling", async () => {
  const { transcript, stage } = await scrollFixture();
  const header = document.querySelector<HTMLElement>(".spg-stage-header");
  if (!header) throw new Error("Missing stage header");
  for (const target of [
    header,
    page.getByTestId("copilot-chat-textarea").element(),
  ]) {
    transcript.scrollTop = 0;
    await userEvent.wheel(target, { delta: { y: 50 } });
    expect(stage.dataset.state).toBe("expanded");
    transcript.scrollTop = transcript.scrollHeight;
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        resolve();
      });
    });
    expect(stage.dataset.state).toBe("expanded");
  }
});

test("native End reaches bottom before collapse and pin blocks automatic collapse", async () => {
  const { transcript, stage } = await scrollFixture();
  await userEvent.wheel(transcript, { delta: { y: -100 } });
  transcript.tabIndex = 0;
  transcript.focus();
  expect(remaining(transcript)).toBeGreaterThan(1);
  await userEvent.keyboard("{End}");
  await vi.waitFor(() => {
    expect(
      stage.dataset.state,
      `remaining=${String(remaining(transcript))} top=${String(transcript.scrollTop)}`,
    ).toBe("collapsed");
  });
  await page
    .getByRole("button", { name: "Lock expanded stage", exact: true })
    .click();
  transcript.scrollTop = transcript.scrollHeight;
  await userEvent.wheel(transcript, { delta: { y: 100 } });
  expect(stage.dataset.state).toBe("expanded");
  await page
    .getByRole("button", { name: "Unlock expanded stage", exact: true })
    .click();
  expect(stage.dataset.state).toBe("expanded");
});
