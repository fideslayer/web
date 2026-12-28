import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { renderAgent } from "../new-thread.browser-test-fixture";
import "@mantine/core/styles.css";
import "../../../../design-system/build/css/themes.css";
import "../../../theme.css";
import "../../../styles.css";

for (const theme of ["dark", "light"]) {
  for (const surface of ["sidebar", "page", "dynamic-dashboard"]) {
    test(`${theme} ${surface}: readable SDK history and unobstructed composer`, async () => {
      await page.viewport(1000, 700);
      document.documentElement.dataset.theme = theme;
      const agent = renderAgent(surface);
      const composer = page.getByTestId("copilot-chat-textarea");
      await expect.element(composer).toBeVisible();
      await expect
        .element(
          page.getByRole("button", { name: "Send message", exact: true }),
        )
        .toBeVisible();
      agent.setMessages([
        { id: "question", role: "user", content: "Review this release" },
        {
          id: "answer",
          role: "assistant",
          content:
            "## Release review\n\nReadable **evidence** and `checks`.\n\n" +
            "A long answer with evidence. ".repeat(100),
        },
      ]);
      const message = page.getByTestId("copilot-assistant-message");
      await expect.element(message).toBeVisible();
      await expect
        .element(page.getByRole("heading", { name: "Release review" }))
        .toBeVisible();
      const expected = getComputedStyle(message.element()).color;
      expect(
        getComputedStyle(message.element().querySelector("p")!).color,
      ).toBe(expected);
      expect(
        getComputedStyle(
          message.element().querySelector('[data-streamdown="strong"]')!,
        ).color,
      ).toBe(expected);
      expect(
        getComputedStyle(message.element().querySelector("h2")!).color,
      ).toBe(expected);
      const suggestions = document.querySelector(
        ".user-facing-agent-suggestions",
      );
      if (suggestions)
        expect(getComputedStyle(suggestions).display).toBe("none");
      const chat = page.getByTestId("copilot-chat").element();
      const overlay = page.getByTestId("copilot-input-overlay").element();
      expect(getComputedStyle(overlay).position).toBe("relative");
      expect(
        getComputedStyle(page.getByTestId("copilot-chat-input").element())
          .boxShadow,
      ).toBe("none");
      await composer.fill("A multiline draft\n".repeat(12));
      const rect = composer.element().getBoundingClientRect();
      const chatRect = chat.getBoundingClientRect();
      expect(rect.bottom).toBeLessThanOrEqual(chatRect.bottom);
      expect(rect.height).toBeGreaterThan(20);
      const scroll = chat.firstElementChild!;
      expect(scroll.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        overlay.getBoundingClientRect().top + 1,
      );
      expect(scroll.getBoundingClientRect().height).toBeGreaterThan(30);
      await page.viewport(390, 844);
      await expect
        .element(composer)
        .toHaveValue("A multiline draft\n".repeat(12));
      const send = page.getByTestId("copilot-send-button").element();
      const sendRect = send.getBoundingClientRect();
      expect(
        send.contains(
          document.elementFromPoint(
            sendRect.x + sendRect.width / 2,
            sendRect.y + sendRect.height / 2,
          ),
        ),
      ).toBe(true);
    });
  }
}
