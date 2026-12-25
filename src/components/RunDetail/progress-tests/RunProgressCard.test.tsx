import { MantineProvider } from "@mantine/core";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Evidence } from "../../../apiTypes";
import { I18nProvider, type Locale } from "../../../i18n";
import { TRANSLATIONS_HE } from "../../../i18n/locales/he.generated";
import { registerTranslations } from "../../../i18n/registration/registry";
import {
  blockedEvidence,
  doneEvidence,
  doneWithoutEvidence,
  failedEvidence,
  stoppedEvidence,
} from "../../../stories/run-evidence/endedEvidence";
import {
  runningEvidence,
  runningEvidenceHebrew,
} from "../../../stories/run-evidence/runningEvidence";
import { RunProgressCard } from "../RunProgressCard";

registerTranslations({ he: TRANSLATIONS_HE });

function render(evidence: Evidence, locale: Locale = "en") {
  return renderToStaticMarkup(
    <MantineProvider>
      <I18nProvider initialLocale={locale}>
        <RunProgressCard evidence={evidence} />
      </I18nProvider>
    </MantineProvider>,
  );
}

const text = (html: string) => html.replace(/<[^>]+>/g, "");

// What a screen reader gets (the glyphs are hidden from it), and the class that colours each part.
function announced(html: string) {
  const spoken = html.replace(/<span aria-hidden="true">.*?<\/span>/gs, "");
  const badge = spoken.match(
    /<span class="run-progress-state (\w+)">(.*?)<\/div><ol/s,
  );
  const steps = spoken.matchAll(
    /<li class="(\w+)">.*?<strong>(.*?)<\/strong>/gs,
  );
  return {
    heading: text(spoken.match(/<h2>(.*?)<\/h2>/)?.[1] ?? ""),
    badge: [badge?.[1], text(badge?.[2] ?? "")],
    steps: [...steps].map(([, className, label]) => [className, text(label)]),
  };
}

const early = [
  ["complete", "complete: Queued"],
  ["complete", "complete: Starting agent"],
  ["complete", "complete: Running checks"],
];
const collected = ["complete", "complete: Collecting evidence"];
const notCollected = ["incomplete", "not completed: Collecting evidence"];
const notCollectedBlocked = ["blocked", "blocked: Collecting evidence"];
const reported = ["complete", "complete: Report ready"];
const reporting = ["active", "running: Report pending"];
const stopped = [
  ["complete", "complete: Queued"],
  ["blocked", "blocked: Starting agent"],
  ["incomplete", "not completed: Running checks"],
  notCollected,
  ["blocked", "Stopped"],
];

it.each<[string, Evidence, string[][]]>([
  ["running", runningEvidence, [...early, collected, reporting]],
  ["done", doneEvidence, [...early, collected, reported]],
  ["incomplete done", doneWithoutEvidence, [...early, notCollected, reported]],
  [
    "failed",
    failedEvidence,
    [...early, notCollectedBlocked, ["blocked", "Failed"]],
  ],
  ["blocked", blockedEvidence, [...early, collected, ["blocked", "Blocked"]]],
  ["stopped", stoppedEvidence, stopped],
])("announces the states of a %s run", (_name, evidence, steps) => {
  const heading = evidence.run_progress.at(-1)?.label;
  const badge = steps.at(-1);
  expect(announced(render(evidence))).toEqual({ heading, badge, steps });
});

describe("RunProgressCard", () => {
  it("shows 'not completed' as visible text, with an icon and without the detail of work in progress", () => {
    const step = render(doneWithoutEvidence).match(
      /<li class="incomplete".*?<\/li>/s,
    )?.[0];
    expect(step).toContain("<svg");
    expect(step).toContain(
      "<strong>not completed: Collecting evidence</strong>",
    );
    expect(step).not.toContain("are being gathered");
  });

  it("leaves out the detail of work in progress on the step where a run ended", () => {
    const html = render(failedEvidence);
    expect(html).not.toContain("are being gathered");
    expect(html).toContain("Runtime failed before a complete Report");
  });

  it.each<[string, Evidence, "pending" | "blocked"]>([
    ["done", doneEvidence, "pending"],
    ["failed", failedEvidence, "blocked"],
  ])(
    "reads 'Starting agent' as complete on a %s local run with later completed steps",
    (_name, evidence, state) => {
      const run_progress = evidence.run_progress.map((item) =>
        item.phase === "starting_agent" ? { ...item, state } : item,
      );
      const { steps } = announced(render({ ...evidence, run_progress }));
      expect(steps[1]).toEqual(["complete", "complete: Starting agent"]);
    },
  );

  it("keeps 'Running checks' blocked when the evidence of a failed run is complete", () => {
    const states: Record<string, "blocked" | "complete"> = {
      running_checks: "blocked",
      collecting_evidence: "complete",
    };
    const run_progress = failedEvidence.run_progress.map((item) => ({
      ...item,
      state: states[item.phase] ?? item.state,
    }));
    const { steps } = announced(render({ ...failedEvidence, run_progress }));
    expect(steps[2]).toEqual(["blocked", "blocked: Running checks"]);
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
