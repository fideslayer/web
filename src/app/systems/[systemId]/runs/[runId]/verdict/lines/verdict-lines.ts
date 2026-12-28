import type { TranslationKey } from "../../../../../../../i18n";
import type { RunVerdictTranslationKey } from "../translations/run-verdict.translation";
import type { RunVerdictState } from "../run-verdict-state";

const VERDICT_BODY: Partial<Record<RunVerdictState, RunVerdictTranslationKey>> =
  {
    "pending-review": "ui.runVerdict.pendingReviewBody",
    "no-run": "ui.runVerdict.noRunBody",
    "not-run-yet": "ui.runVerdict.notRunYetBody",
    "gate-loading": "ui.runVerdict.gateLoadingBody",
    "gate-error": "ui.runVerdict.gateErrorBody",
  };

type Translate<Key> = (key: Key, variables?: Record<string, string>) => string;

type VerdictLinesInput = {
  state: RunVerdictState | null;
  runId: string;
  runHref: string;
  repository: string;
  pr: string;
  sha: string;
  /** Failed and total flows. The figure shows on NO-GO only. */
  flowCounts?: { failed: number; total: number } | null;
};

/**
 * Builds the verdict page text: the PR line under the verdict word, the state body and the
 * page action, from the gate link's ?repository=&pr=&sha= (Figma 35:2739 GO, 35:2740 NO-GO).
 * Without a PR number the line names the Run; without a repository the action opens the Run, except on GO.
 * On GO without a repository or PR number there is no action (null): the view keeps only the
 * run report link (issue web#949).
 * On NO-GO with flowCounts, the "x of y flows failed" segment ends the subtitle.
 * @param input the verdict state, the Run and the gate link params
 * @param gateText the shared translator
 * @param verdictText the verdict page translator
 * @returns the PR line, the state body and the page action
 */
export function verdictLines(
  input: VerdictLinesInput,
  gateText: Translate<TranslationKey>,
  verdictText: Translate<RunVerdictTranslationKey>,
) {
  const { state, runId, runHref, repository, pr, sha, flowCounts } = input;
  const flowsFailed =
    state === "no-go" && flowCounts
      ? verdictText("ui.runVerdict.flowsFailedLine", {
          failed: String(flowCounts.failed),
          total: String(flowCounts.total),
        })
      : "";
  const subtitle = pr
    ? [
        gateText("ui.enforcementOff.subtitlePr", { pr }),
        state === "no-go" ? gateText("ui.enforcementOff.doNotMerge") : "",
        sha
          ? verdictText("ui.runVerdict.headSha", { sha: sha.slice(0, 7) })
          : "",
        flowsFailed,
      ]
        .filter(Boolean)
        .join(" · ")
    : [verdictText("ui.runVerdict.subtitleRun", { runId }), flowsFailed]
        .filter(Boolean)
        .join(" · ");
  // GO hides the back button until the pull request URL is known (web#949).
  const action =
    state === "go" && repository && pr
      ? {
          href: `https://github.com/${repository}/pull/${pr}`,
          label: gateText("ui.enforcementOff.backToPr"),
          icon: "back",
        }
      : state === "go"
        ? null
        : state === "no-go"
          ? {
              href: runHref,
              label: gateText("ui.enforcementOff.seeWhatFailed"),
              icon: "forward",
            }
          : {
              href: runHref,
              label: verdictText("ui.runVerdict.openRun"),
              icon: "none",
            };
  const bodyKey = state ? VERDICT_BODY[state] : undefined;
  return { subtitle, body: bodyKey ? verdictText(bodyKey) : "", action };
}
