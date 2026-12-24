import { MantineProvider } from "@mantine/core";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { I18nProvider, type Locale } from "../../../i18n";
import { TRANSLATIONS_HE } from "../../../i18n/locales/he.generated";
import { registerTranslations } from "../../../i18n/registration/registry";
import {
  doneWithoutEvidence,
  failedEvidence,
} from "../../../stories/run-evidence/endedEvidence";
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
    expect(text(html)).not.toContain("running:");
    expect(html).toContain(
      '<span class="run-progress-state blocked">Failed</span>',
    );
    expect(html).toContain("<h2>Failed</h2>");
    const classes = [...html.matchAll(/<li class="([^"]*)"/g)].map(
      (match) => match[1],
    );
    expect(classes.at(-1)).toBe("blocked");
  });

  it("never says running for a finished run without evidence", () => {
    const html = render(doneWithoutEvidence);
    const badge =
      html.match(
        /<span class="run-progress-state complete">.*?Report ready/s,
      )?.[0] ?? "";
    expect(text(badge)).toBe("complete: Report ready");
    expect(text(html)).toContain("not completed: Collecting evidence");
    expect(text(html)).not.toContain("running:");
    const incomplete =
      html.match(/<li class="incomplete".*?<\/li>/s)?.[0] ?? "";
    expect(incomplete).toContain("<svg");
    expect(incomplete).toContain(
      "<strong>not completed: Collecting evidence</strong>",
    );
  });

  it("keeps the report step running for a run with a partial report", () => {
    const partial: typeof runningEvidence = {
      ...runningEvidence,
      run_progress: runningEvidence.run_progress.map((phase) =>
        phase.phase === "report_ready"
          ? { ...phase, state: "complete" as const, label: "Report pending" }
          : phase,
      ),
    };
    const html = render(partial);
    expect(text(html)).toContain("running: Report pending");
    expect(text(html)).not.toContain("complete: Report pending");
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
