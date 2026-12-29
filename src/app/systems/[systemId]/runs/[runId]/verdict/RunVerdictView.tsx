import { useArtifactSource } from "../../../../../../artifact-access/artifact-access";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Evidence } from "../../../../../../apiTypes";
import { ActorName } from "../../../../../../components/ActorName/ActorName";
import { PhaseStrip } from "../../../../../../components/PhaseStrip/PhaseStrip";
import { useTranslation } from "../../../../../../i18n";
import type { EnforcementOffParams } from "../../../enforcement-off/enforcement-off-params";
import { flowCounts, type VerdictCounts } from "./counts/verdict-counts";
import { VerdictFigures } from "./counts/VerdictFigures";
import {
  findBugVideoUrl,
  liveLogLines,
  RUN_VERDICT_WORD,
  type RunVerdictState,
  useRunVerdictText,
  verdictTone,
  withCompletePhase,
} from "./run-verdict-state";
import { verdictLines } from "./lines/verdict-lines";
import "./styles/run-verdict-page.css";
import "./styles/run-verdict-blocks.css";

export type RunVerdictViewProps = {
  /** The verdict word's state. Null while the Run loads. */
  state: RunVerdictState | null;
  evidence: Evidence | undefined;
  runId: string;
  runHref: string;
  /** The run report link, with the page's query string kept. */
  reportHref: string;
  enforcement: EnforcementOffParams;
  /** The page header. Gets the subtitle line, which only the view computes. */
  header: (subtitle: string) => ReactNode;
  /** The NO-GO flow and step figures, from the page's report query. Null when none. */
  counts?: VerdictCounts | null;
  /** True while the NO-GO report loads, so the figures keep their height. */
  figuresPending?: boolean;
  /** An error shown right under the verdict word. */
  notice?: ReactNode;
};

// The verdict page body. It renders the state and counts it is given and reads no route or query.
export function RunVerdictView({
  state,
  evidence,
  runId,
  runHref,
  reportHref,
  enforcement,
  header,
  counts = null,
  figuresPending = false,
  notice = null,
}: RunVerdictViewProps) {
  const t = useRunVerdictText();
  const { t: gateText } = useTranslation();
  const run = evidence?.run;
  const tone = verdictTone(state);
  const bugVideo =
    state === "no-go" ? findBugVideoUrl(evidence?.artifact_manifest) : null;
  const logLines = state === "running" ? liveLogLines(evidence) : [];
  const { subtitle, body, action } = verdictLines(
    {
      state,
      runId,
      runHref,
      flowCounts: counts && flowCounts(counts),
      ...enforcement,
    },
    gateText,
    t,
  );

  return (
    <section
      className="run-verdict-page"
      aria-labelledby="run-verdict-title"
      aria-busy={state === null}
    >
      {header(subtitle)}
      <div className="run-verdict-rule-heavy" />
      <div className="run-verdict-section-header">
        <span aria-hidden="true" className="run-verdict-rule-thin" />
        <span className="run-verdict-label">
          {t("ui.runVerdict.verdictLabel")}
        </span>
      </div>
      <h1
        className={`run-verdict-word run-verdict-word-${tone}`}
        id="run-verdict-title"
      >
        {state ? RUN_VERDICT_WORD[state] : ""}
      </h1>
      {notice}
      <p className="run-verdict-subtitle">{subtitle}</p>
      {counts || figuresPending ? <VerdictFigures counts={counts} /> : null}
      {state === "go" && evidence?.reviewed_display_name ? (
        <div className="run-verdict-figure">
          <ActorName
            name={evidence.reviewed_display_name}
            via={evidence.reviewed_via}
          />
          <span className="run-verdict-muted">
            {gateText("ui.enforcementOff.approvedBy")}
          </span>
        </div>
      ) : null}
      {body ? <p className="run-verdict-body">{body}</p> : null}
      {run?.review_note && (state === "go" || state === "no-go") ? (
        <p className="run-verdict-body">{run.review_note}</p>
      ) : null}
      {state === "running" && evidence ? (
        <PhaseStrip
          label={t("ui.runVerdict.progressLabel")}
          phases={withCompletePhase(
            evidence.run_progress,
            run?.status,
            t("ui.runVerdict.phaseComplete"),
          )}
        />
      ) : null}
      {logLines.length > 0 && (
        <pre
          className="run-verdict-log"
          aria-label={t("ui.runVerdict.liveLogLabel")}
        >
          {logLines.join("\n")}
        </pre>
      )}
      {bugVideo ? (
        <figure className="run-verdict-video">
          <BugVideo src={bugVideo} />
          <figcaption className="run-verdict-muted">
            {t("ui.runVerdict.bugVideoCaption")}
          </figcaption>
        </figure>
      ) : null}
      <div className="run-verdict-actions">
        <Link
          className={`run-verdict-action run-verdict-action-${tone} run-verdict-action-${action.icon}`}
          href={action.href}
        >
          {action.label}
        </Link>
        {state === "go" || state === "no-go" ? (
          <Link
            className={`run-verdict-action run-verdict-action-${tone} run-verdict-action-forward`}
            href={reportHref}
          >
            {t("ui.runVerdict.seeRunReport")}
          </Link>
        ) : null}
      </div>
    </section>
  );
}

// Videos cannot send the scoped token, so the registry artifact loads as a blob.
function BugVideo({ src }: { src: string }) {
  const source = useArtifactSource(src);
  return source ? <video controls preload="metadata" src={source} /> : null;
}
