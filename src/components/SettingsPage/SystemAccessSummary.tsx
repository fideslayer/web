import { literal } from "../../type-assertions";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { defaultSystemAccessPolicy } from "../RunSetupPage/environmentPreferences";
import { useTranslation } from "../../i18n";

interface SystemAccessSummaryProps {
  environment: EnvironmentPromptDraft | undefined;
}

const ACTION_LABELS = literal([
  ["view_system", "ui.report.openArtifact"],
  ["trigger_run", "ui.coverage.start"],
  ["edit_system", "ui.system.edit"],
  ["manage_access", "wf.settings.accessPolicy"],
]);

export function SystemAccessSummary({ environment }: SystemAccessSummaryProps) {
  const { t } = useTranslation();
  const policy = environment?.accessPolicy ?? defaultSystemAccessPolicy;
  return (
    <div
      className="system-access-summary"
      aria-label={t("wf.settings.accessPolicy")}
    >
      <span className="summary-label">{t("ui.review.accept")}</span>
      <strong>{policy?.workspace_id ?? t("ui.env.workspace")}</strong>
      <div className="system-access-chips">
        {ACTION_LABELS.map(([action, key]) => (
          <span className="access-chip" key={action}>
            {t(key)}: {rolesForAction(environment, action).join(" /")}
          </span>
        ))}
      </div>
    </div>
  );
}

function rolesForAction(
  environment: EnvironmentPromptDraft | undefined,
  action: (typeof ACTION_LABELS)[number][0],
) {
  const grants =
    (environment?.accessPolicy ?? defaultSystemAccessPolicy).grants[action] ??
    [];
  const roles = grants
    .map((grant) => grant.required.system_role)
    .filter((role): role is string => Boolean(role));
  return roles.length > 0 ? roles : ["deny"];
}
