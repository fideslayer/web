import { MantineProvider } from "@mantine/core";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { I18nProvider, type Locale } from "../../../i18n";
import { TRANSLATIONS_HE } from "../../../i18n/locales/he.generated";
import { registerTranslations } from "../../../i18n/registration/registry";
import {
  runningEvidence,
  runningEvidenceHebrew,
} from "../../../stories/run-evidence/runningEvidence";
import { RunProgressCard } from "../RunProgressCard";

registerTranslations({ he: TRANSLATIONS_HE });

function render(evidence: typeof runningEvidence, locale: Locale = "en") {
  return renderToStaticMarkup(
    <MantineProvider>
      <I18nProvider initialLocale={locale}>
        <RunProgressCard evidence={evidence} />
      </I18nProvider>
    </MantineProvider>,
  );
}

const text = (html: string) => html.replace(/<[^>]+>/g, "");

const failedEvidence: typeof runningEvidence = {
  ...runningEvidence,
  run: { ...runningEvidence.run, status: "failed" as const },
  run_progress: runningEvidence.run_progress.map((phase) => {
    if (phase.phase === "collecting_evidence")
      return { ...phase, state: "blocked" as const };
    if (phase.phase === "report_ready")
      return { ...phase, state: "complete" as const, label: "Failed" };
    return phase;
  }),
};

const doneEvidence: typeof runningEvidence = {
  ...runningEvidence,
  run: { ...runningEvidence.run, status: "done" as const },
  run_progress: runningEvidence.run_progress.map((phase) => {
    if (phase.phase === "collecting_evidence")
      return { ...phase, state: "active" as const };
    if (phase.phase === "report_ready")
      return {
        ...phase,
        state: "complete" as const,
        label: "Report ready",
      };
    return phase;
  }),
};

describe("RunProgressCard", () => {
  it("announces each step state in text, not only in the aria-hidden glyph", () => {
    const html = render(runningEvidence);
    expect(html).toContain('<span aria-hidden="true">');
    expect(text(html)).toContain("complete: Queued");
    expect(text(html)).toContain("running: Report pending");
  });

  it("puts the state name into the text of the state badge", () => {
    const html = render(runningEvidence);
    const badge =
      html.match(
        /<span class="run-progress-state active">.*?Report pending/s,
      )?.[0] ?? "";
    expect(text(badge)).toBe("running: Report pending");
  });

  it("marks an ended run as blocked and shows Failed as the outcome", () => {
    const html = render(failedEvidence);
    expect(text(html)).toContain("blocked: Collecting evidence");
    expect(text(html)).toContain("Failed");
    expect(text(html)).not.toContain("complete: Failed");
    expect(html).toMatch(/<li class="blocked">(?:(?!<\/li>).)*Failed/s);
    expect(html).toContain('class="run-progress-state blocked"');
  });

  it("shows the active phase as running for a done run", () => {
    const html = render(doneEvidence);
    const badge =
      html.match(
        /<span class="run-progress-state active">.*?Collecting evidence/s,
      )?.[0] ?? "";
    expect(text(badge)).toBe("running: Collecting evidence");
    expect(text(html)).not.toContain("complete: Collecting evidence");
  });

  it("renders the state words in Hebrew", () => {
    const html = render(runningEvidenceHebrew, "he");
    expect(text(html)).toContain("הושלם: נכנסה לתור ההרצה");
    expect(text(html)).toContain("בהרצה: הדוח ממתין להשלמה");
  });

  it("uses a Hebrew fixture, not the English running evidence, for the Hebrew story", () => {
    const labels = runningEvidenceHebrew.run_progress.map(
      (phase) => phase.label,
    );
    const hebrewLetters = /[֐-׿]/;
    expect(labels.every((label) => hebrewLetters.test(label))).toBe(true);
    expect(runningEvidenceHebrew.run_progress).not.toEqual(
      runningEvidence.run_progress,
    );
  });
});
