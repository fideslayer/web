import "../../../i18n/registration/register-all-translations";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../i18n";
import type { Reviewer } from "../../../coverage/coverage-types";
import { CoveragePanel } from "../CoveragePanel";

const selfApprovedAgent = (on_behalf_of_name: string | null): Reviewer => ({
  reviewer_kind: "agent",
  reviewed_display_name: null,
  on_behalf_of_name,
  owner_known: true,
  owner_is_viewer: false,
  self_approved: true,
});

function renderSelfApproved(
  locale: "en" | "es" | "he" | "hi",
  reviewer: Reviewer,
) {
  const html = renderToStaticMarkup(
    <I18nProvider initialLocale={locale}>
      <CoveragePanel
        open={[]}
        reviewer={reviewer}
        evidence={{ files: 0, notes: 0, strength: null }}
      />
    </I18nProvider>,
  );
  return html.replace(/&#x27;/g, "'");
}

describe("CoveragePanel self-approved line names the owner", () => {
  it.each([
    ["en", "Dana's Agent reviewed its own run."],
    ["es", "El agente de Dana revisó su propio run."],
    ["he", "הסוכן של Dana סקר את הריצה של עצמו."],
    ["hi", "Dana के एजेंट ने अपने ही रन की समीक्षा की।"],
  ] as const)("%s names the owner", (locale, sentence) => {
    expect(renderSelfApproved(locale, selfApprovedAgent("Dana"))).toContain(
      sentence,
    );
  });

  it.each([
    ["en", "Your Agent reviewed its own run."],
    ["es", "Tu agente revisó su propio run."],
    ["he", "הסוכן שלך סקר את הריצה של עצמו."],
    ["hi", "आपके एजेंट ने अपने ही रन की समीक्षा की।"],
  ] as const)(
    "%s says Your Agent when the viewer owns it",
    (locale, sentence) => {
      const reviewer = { ...selfApprovedAgent(null), owner_is_viewer: true };
      expect(renderSelfApproved(locale, reviewer)).toContain(sentence);
    },
  );

  it("says a team member's Agent when an owner id has no name", () => {
    expect(renderSelfApproved("en", selfApprovedAgent(null))).toContain(
      "A team member's Agent reviewed its own run.",
    );
  });

  it("falls back to the generic sentence when no owner is sent", () => {
    const reviewer = { ...selfApprovedAgent(null), owner_known: false };
    expect(renderSelfApproved("en", reviewer)).toContain(
      "The agent reviewed its own run.",
    );
  });
});
