import { useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";

import { useTranslation } from "../../../../i18n";
import { APP_PATHS } from "../../../paths";
import { useSystemQuery } from "../../../queries/workspaceData";
import {
  EnforcementOffMasthead,
  type CopyState,
} from "./EnforcementOffMasthead";
import { SystemSettingsResourceState } from "../settings/SystemSettingsResourceState";
import { systemSettingsResourceState } from "../settings/system-settings-resource-state";

import "./enforcement-off-page.css";
import "./enforcement-off-verdict.css";

export function EnforcementOffPage() {
  const { t } = useTranslation();
  const { systemId: encodedSystemId } =
    useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(encodedSystemId ?? "");
  const searchParameters = useSearchParams();
  const repository = searchParameters?.get("repository")?.trim() ?? "";
  const pr = searchParameters?.get("pr")?.trim() ?? "";
  const sha = searchParameters?.get("sha")?.trim() ?? "";
  const systemQuery = useSystemQuery(systemId);
  const system = systemQuery.data;
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const resourceState = systemSettingsResourceState({
    hasSystem: Boolean(system),
    isError: systemQuery.isError,
    isPending: systemQuery.isPending,
  });

  if (resourceState !== "ready" || !system)
    return (
      <section className="enforcement-off-page">
        <SystemSettingsResourceState
          isRetrying={systemQuery.isFetching}
          onRetry={() => void systemQuery.refetch()}
          state={resourceState === "ready" ? "missing" : resourceState}
        />
      </section>
    );

  const settingsPath = APP_PATHS.systemSettings(systemId);
  const subtitle = [
    t("ui.enforcementOff.subtitleSystem", { name: system.name }),
    repository,
    pr ? t("ui.enforcementOff.subtitlePr", { pr }) : "",
    sha ? t("ui.enforcementOff.subtitleHead", { sha: sha.slice(0, 7) }) : "",
  ]
    .filter(Boolean)
    .join(" · ");

  async function copyAgentPrompt() {
    const target =
      repository && pr
        ? t("ui.enforcementOff.promptTarget", { repository, pr })
        : t("ui.enforcementOff.promptTargetUnknown");
    const prompt = t("ui.enforcementOff.promptText", {
      name: system?.name ?? "",
      settingsUrl: `${globalThis.location.origin}${settingsPath}`,
      target,
    });
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <section
      className="enforcement-off-page"
      aria-labelledby="enforcement-off-title"
    >
      <EnforcementOffMasthead
        copyState={copyState}
        onCopy={() => void copyAgentPrompt()}
      />

      <div className="enforcement-off-rule-heavy" />

      <div className="enforcement-off-section-header">
        <span aria-hidden="true" className="enforcement-off-rule-thin" />
        <span className="enforcement-off-label enforcement-off-muted">
          {t("ui.enforcementOff.verdictLabel")}
        </span>
      </div>

      <div className="enforcement-off-verdict">
        <h1 className="enforcement-off-title" id="enforcement-off-title">
          <span className="enforcement-off-title-kicker">
            {t("ui.enforcementOff.verdictTitle")}
          </span>
          <span className="enforcement-off-title-state">
            {t("ui.enforcementOff.verdictState")}
          </span>
        </h1>
        <p className="enforcement-off-subtitle">{subtitle}</p>
      </div>

      <div className="enforcement-off-warning">
        <p className="enforcement-off-warning-title">
          {t("ui.enforcementOff.warningTitle")}
        </p>
        <p className="enforcement-off-warning-body">
          {t("ui.enforcementOff.warningBody")}
        </p>
        <Link className="enforcement-off-link" href={settingsPath}>
          {t("ui.enforcementOff.settingsLink")}
        </Link>
      </div>

      <div className="enforcement-off-figures">
        <div className="enforcement-off-figure">
          <p className="enforcement-off-figure-value">0</p>
          <p className="enforcement-off-caption">
            {t("ui.enforcementOff.flowsRunCaption")}
          </p>
        </div>
        <div className="enforcement-off-figure">
          <p className="enforcement-off-figure-value">
            {t("ui.enforcementOff.enforcementValue")}
          </p>
          <p className="enforcement-off-caption">
            {t("ui.enforcementOff.enforcementCaption")}
          </p>
        </div>
      </div>

      <Link className="enforcement-off-action" href={settingsPath}>
        <span className="enforcement-off-label">
          {t("ui.enforcementOff.turnOnButton")}
        </span>
        <span
          aria-hidden="true"
          className="enforcement-off-icon enforcement-off-icon-arrow"
        />
      </Link>
    </section>
  );
}
