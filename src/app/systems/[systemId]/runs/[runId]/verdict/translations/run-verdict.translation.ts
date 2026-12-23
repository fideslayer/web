// cspell:disable

import { RUN_VERDICT_TRANSLATIONS_LOCALES } from "./run-verdict.translation.locales";

const RUN_VERDICT_TRANSLATIONS = {
  en: {
    "ui.runVerdict.verdictLabel": "Verdict",
    "ui.runVerdict.subtitleRun": "Run {runId}",
    "ui.runVerdict.confidence": "confidence",
    "ui.runVerdict.pendingReviewBody":
      "The run finished and is waiting for a review decision.",
    "ui.runVerdict.noRunBody": "No run exists for this link.",
    "ui.runVerdict.notRunYetBody": "The run is ready and has not started.",
    "ui.runVerdict.gateLoadingBody":
      "Loading the registry verdict for this commit.",
    "ui.runVerdict.gateErrorBody":
      "The registry verdict could not be loaded. Reload the page to try again.",
    "ui.runVerdict.repositoryListFailed":
      "🙈 Oops, we could not read the repository list: {cause} This page cannot add a repository id to its requests. Reload the page to try again.",
    "ui.runVerdict.repositoryNotLinked":
      "🧩 {repository} is not linked to this System, so this page cannot add a repository id to its requests. Link it to the System, then reload the page.",
    "ui.runVerdict.startFailed":
      "🙈 Oops, we could not confirm that the runs started: {cause} Press the button to try again.",
    "ui.runVerdict.runLoadFailed":
      "🙈 Oops, we could not load this run: {cause} Reload the page to try again.",
    "ui.runVerdict.cause.network":
      "we could not reach the server. Check your connection.",
    "ui.runVerdict.cause.access":
      "we could not get access to the registry of this workspace ({reason}).",
    "ui.runVerdict.cause.server": "our server hit an error.",
    "ui.runVerdict.cause.refused":
      "the registry refused the request ({reason}).",
    "ui.runVerdict.cause.not_linked":
      "the System does not link this repository.",
    "ui.runVerdict.cause.other": "something broke on our side ({reason}).",
    "ui.runVerdict.traceCode": "Trace code: {code}",
    "ui.runVerdict.progressLabel": "Run progress",
    "ui.runVerdict.phaseComplete": "Complete",
    "ui.runVerdict.liveLogLabel": "Live log",
    "ui.runVerdict.bugVideoCaption": "Bug video recorded by the agent",
    "ui.runVerdict.openRun": "Open run",
    "ui.runVerdict.seeRunReport": "See the run report",
    "ui.runVerdict.promptText":
      "Open the FidesLayer run {runId} and check its verdict: {runUrl}",
    "ui.runVerdict.previewGoal":
      "Your AI agent opens run {runId} and reports its verdict.",
    "ui.runVerdict.previewPrompt": "Prompt",
    "ui.runVerdict.previewHint": "Click to copy",
    "ui.notApplicable.missing": "No not-applicable record passes this commit.",
    "ui.notApplicable.openPullRequest": "Open pull request",
    "ui.notApplicable.promptText":
      "Open pull request {repository} #{pr} and check the not-applicable reason at {url}.",
    "ui.notApplicable.reasonLabel": "Reason",
    "ui.notApplicable.showFull": "Show full reason",
    "ui.notApplicable.showLess": "Show less",
    "ui.notApplicable.subtitle": "{repository} · PR #{pr} · head {sha}",
    "ui.notApplicable.verdictWord": "Not applicable",
    "ui.runVerdict.headSha": "head {sha}",
    "ui.runVerdict.flowsFailed": "flows failed",
    "ui.runVerdict.stepsFailed": "steps failed",
    "ui.runVerdict.flowsFailedLine": "{failed} of {total} flows failed",
    "ui.runVerdict.checkRed": "check red",
    "ui.runVerdict.noRunPromptTarget": "{repository}#{pr}",
    "ui.runVerdict.noRunPromptTargetUnknown": "the pull request",
    "ui.runVerdict.noRunPromptText":
      "FidesLayer has no run for {target}. Run the System flows for this pull request so the gate can validate it: {flowsUrl}",
    "ui.runVerdict.noRunCopyTitle": "Copy prompt",
    "ui.runVerdict.noRunCopyBody":
      "Paste it into your AI agent. It writes a plan, runs the flows and submits the result.",
    "ui.runVerdict.noRunManualTitle": "Run manually",
    "ui.runVerdict.noRunManualBody":
      "Test the flows yourself and upload the evidence.",
    "ui.runVerdict.noRunSetupTitle": "FidesLayer setup",
    "ui.runVerdict.noRunSetupBody":
      "Connect the MCP server and GitHub App so runs start on every push.",
  },
  ...RUN_VERDICT_TRANSLATIONS_LOCALES,
};

export type RunVerdictTranslationKey = keyof typeof RUN_VERDICT_TRANSLATIONS.en;

export type RunVerdictLocale = keyof typeof RUN_VERDICT_TRANSLATIONS;

/**
 * Reads one verdict string for a locale and fills {name} placeholders. Only the verdict
 * page reads these strings, so they stay out of the shared translation dictionary.
 * @param locale
 * @param key
 * @param variables
 */
export function runVerdictText(
  locale: RunVerdictLocale,
  key: RunVerdictTranslationKey,
  variables: Record<string, string | number> = {},
): string {
  const template: string = RUN_VERDICT_TRANSLATIONS[locale][key];
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name: string) =>
    String(variables[name] ?? match),
  );
}
