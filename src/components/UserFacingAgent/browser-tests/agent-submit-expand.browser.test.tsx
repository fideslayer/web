import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
  createRuntimeFixture,
  renderAgent,
} from "../new-thread.browser-test-fixture";
import { activeSystemsPrompt } from "../suggested-prompts/active-systems";

const newThread = () =>
  page.getByRole("button", { name: "New thread", exact: true });
const composer = () => page.getByTestId("copilot-chat-textarea");
const suggestions = () => page.getByLabelText("Suggested agent questions");

test.each(["sidebar", "page", "dynamic-dashboard"])(
  "%s: suggested prompts hide on Enter submit, stay hidden through the response, and reset on new thread",
  async (surface) => {
    await page.viewport(1200, 818);
    const runtime = createRuntimeFixture();
    renderAgent(surface);
    if (surface === "dynamic-dashboard") {
      // Suggestions are collapsed in the compact dashboard panel by design;
      // expand it to exercise the same visibility toggle as the other surfaces.
      await page.getByRole("button", { name: "Expand ↗", exact: true }).click();
    }
    await expect.element(suggestions()).toBeVisible();
    await composer().fill("Typed question");
    await composer().element().focus();
    await userEvent.keyboard("{Enter}");
    await vi.waitFor(() => {
      expect(runtime.requests).toHaveLength(1);
    });
    await expect.element(suggestions()).not.toBeInTheDocument();
    runtime.finish();
    await expect.element(suggestions()).not.toBeInTheDocument();
    await newThread().click();
    await expect.element(suggestions()).toBeVisible();
  },
);

test.each(["sidebar", "page"])(
  "%s: suggested prompts hide on Send button click and on suggestion click",
  async (surface) => {
    const runtimeA = createRuntimeFixture();
    renderAgent(surface);
    await expect.element(suggestions()).toBeVisible();
    await composer().fill("Manual question");
    await page.getByTestId("copilot-send-button").click();
    await vi.waitFor(() => {
      expect(runtimeA.requests).toHaveLength(1);
    });
    await expect.element(suggestions()).not.toBeInTheDocument();
    runtimeA.finish();

    await newThread().click();
    await expect.element(suggestions()).toBeVisible();

    const runtimeB = createRuntimeFixture();
    await page.getByRole("button", { name: activeSystemsPrompt }).click();
    await vi.waitFor(() => {
      expect(runtimeB.requests).toHaveLength(1);
    });
    await expect.element(suggestions()).not.toBeInTheDocument();
    runtimeB.finish();
  },
);

test("page: the /assistant surface reuses the sidebar shell instead of the standalone markup", async () => {
  renderAgent("page");
  await expect
    .element(page.getByText("Workspace copilot", { exact: true }))
    .toBeVisible();
  await expect
    .element(page.getByRole("heading", { name: "FidesLayer agent", level: 2 }))
    .toBeVisible();
  await expect.element(page.getByText("Ready", { exact: true })).toBeVisible();
  await expect.element(suggestions()).toBeVisible();
  await expect
    .element(page.getByText("Ask the FidesLayer agent", { exact: true }))
    .not.toBeInTheDocument();
  await expect
    .element(
      page.getByText(/Product tools and MCP-backed actions/, {
        exact: false,
      }),
    )
    .not.toBeInTheDocument();
  const shellCount = document.querySelectorAll(".user-facing-agent").length;
  expect(shellCount).toBe(1);
});
