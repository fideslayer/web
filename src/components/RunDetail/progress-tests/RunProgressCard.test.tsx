import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../../i18n";
import {
  runningEvidence,
  runningEvidenceHebrew,
} from "../../../stories/run-evidence/runningEvidence";
import { RunProgressCard } from "../RunProgressCard";

function render(evidence: typeof runningEvidence) {
  return renderToStaticMarkup(
    <I18nProvider initialLocale="en">
      <RunProgressCard evidence={evidence} />
    </I18nProvider>,
  );
}

describe("RunProgressCard", () => {
  it("announces each step state in text, not only in the aria-hidden glyph", () => {
    const html = render(runningEvidence);
    expect(html).toContain('<span aria-hidden="true">');
    expect(html).toContain(
      '<span class="run-progress-sr-only">complete: </span>Queued',
    );
    expect(html).toContain(
      '<span class="run-progress-sr-only">running: </span>Report pending',
    );
  });

  it("puts the header state name into the accessible name of the state badge", () => {
    const html = render(runningEvidence);
    expect(html).toMatch(
      /class="run-progress-state active"><span class="run-progress-sr-only">running: <\/span>Report pending/,
    );
  });

  it("uses a Hebrew fixture, not the English running evidence, for the Hebrew story", () => {
    const labels = runningEvidenceHebrew.run_progress.map(
      (phase) => phase.label,
    );
    const hebrewLetters = /[\u0590-\u05FF]/;
    expect(labels.every((label) => hebrewLetters.test(label))).toBe(true);
    expect(runningEvidenceHebrew.run_progress).not.toEqual(
      runningEvidence.run_progress,
    );
  });
});
