import { act } from "react";
import { expect, test, vi } from "vitest";
import { labels, renderFourActions } from "./four-actions.browser-test-fixture";

test("a chosen action becomes the next user message and waits for the run", async () => {
  const view = renderFourActions();
  await vi.waitFor(() => {
    expect(view.buttons().map(({ textContent }) => textContent)).toEqual([
      ...labels,
    ]);
    expect(view.buttons().every(({ disabled }) => !disabled)).toBe(true);
  });
  act(() => view.buttons()[2]?.click());
  await vi.waitFor(() => expect(view.requests).toHaveLength(1));
  const sent = view.requests[0]?.messages.at(-1);
  expect(sent).toMatchObject({ role: "user", content: "Review" });
  await vi.waitFor(() =>
    expect(view.buttons().every(({ disabled }) => disabled)).toBe(true),
  );
  // A second choice while the agent is still answering is not sent.
  act(() => view.buttons()[0]?.click());
  expect(view.requests).toHaveLength(1);
  act(() => view.finish());
  await vi.waitFor(() =>
    expect(view.buttons().every(({ disabled }) => !disabled)).toBe(true),
  );
  expect(
    view.agent.messages.filter(({ role }) => role === "user"),
  ).toHaveLength(1);
});
