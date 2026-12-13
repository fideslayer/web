import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TRANSLATIONS } from "../i18n/translation";
import { AppFrameShell } from "./AppFrameShell";

describe("AppFrameShell server markup", () => {
  const html = renderToStaticMarkup(createElement(AppFrameShell));

  it("renders the English sign-in card in the server HTML", () => {
    expect(html).toContain('class="auth-screen auth-screen-server"');
    expect(html).toContain("Sign in to FidesLayer");
    expect(html).toContain(TRANSLATIONS.en["app.auth.signIn.detail"]);
  });

  it("sends no email field in the server form before hydration", () => {
    expect(html).not.toContain('name="email"');
    expect(html).toMatch(/<input[^>]*id="universal-email"/);
    expect(html).not.toMatch(/<input[^>]*name=/);
    expect(html).toMatch(
      /<button class="auth-submit" type="submit" disabled=""/,
    );
  });

  it("keeps the skeleton as a sibling of the card", () => {
    expect(html).toContain("app-frame-skeleton");
  });
});
