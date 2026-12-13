import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";

import { APP_PATHS } from "../../../paths";
import {
  EnforcementOffMasthead,
  type CopyState,
} from "../enforcement-off/EnforcementOffMasthead";
import { readEnforcementOffParams } from "../enforcement-off/enforcement-off-params";
import {
  RUN_VERDICT_WORD,
  useRunVerdictText,
} from "../runs/[runId]/verdict/run-verdict-state";
import "../runs/[runId]/verdict/run-verdict-page.css";
import "./no-run-page.css";

export function NoRunPage() {
  const t = useRunVerdictText();
  const { systemId: encodedSystemId } =
    useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(encodedSystemId ?? "");
  const { repository, pr, sha } = readEnforcementOffParams(useSearchParams());
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const flowsPath = APP_PATHS.systemFlows(systemId);
  const settingsPath = APP_PATHS.systemSettings(systemId);
  const subtitle = [
    sha ? t("ui.runVerdict.headSha", { sha: sha.slice(0, 7) }) : "",
    t("ui.runVerdict.checkRed"),
  ]
    .filter(Boolean)
    .join(" · ");

  async function copyAgentPrompt() {
    const target =
      repository && pr
        ? t("ui.runVerdict.noRunPromptTarget", { repository, pr })
        : t("ui.runVerdict.noRunPromptTargetUnknown");
    const prompt = t("ui.runVerdict.noRunPromptText", {
      target,
      flowsUrl: `${globalThis.location.origin}${flowsPath}`,
    });
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <section className="run-verdict-page" aria-labelledby="no-run-title">
      <EnforcementOffMasthead
        copyState={copyState}
        onCopy={() => void copyAgentPrompt()}
      />
      <div className="run-verdict-rule-heavy" />
      <div className="run-verdict-section-header">
        <span aria-hidden="true" className="run-verdict-rule-thin" />
        <span className="run-verdict-label run-verdict-muted">
          {t("ui.runVerdict.verdictLabel")}
        </span>
      </div>

      <h1 className="run-verdict-word no-run-word" id="no-run-title">
        {RUN_VERDICT_WORD["no-run"]}
      </h1>
      <p className="run-verdict-subtitle">{subtitle}</p>

      <div className="no-run-cards">
        <button
          className="no-run-card"
          onClick={() => void copyAgentPrompt()}
          type="button"
        >
          <span className="no-run-card-title">
            {t("ui.runVerdict.noRunCopyTitle")}
          </span>
          <span className="no-run-card-body">
            {t("ui.runVerdict.noRunCopyBody")}
          </span>
        </button>
        <Link className="no-run-card" href={flowsPath}>
          <h2 className="no-run-card-title">
            {t("ui.runVerdict.noRunManualTitle")}
          </h2>
          <p className="no-run-card-body">
            {t("ui.runVerdict.noRunManualBody")}
          </p>
        </Link>
        <Link className="no-run-card" href={settingsPath}>
          <h2 className="no-run-card-title">
            {t("ui.runVerdict.noRunSetupTitle")}
          </h2>
          <p className="no-run-card-body">
            {t("ui.runVerdict.noRunSetupBody")}
          </p>
        </Link>
      </div>
    </section>
  );
}
