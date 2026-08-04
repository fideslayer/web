import type { RunSetupState } from "./runSetup";
import { HelpLabel } from "./SetupHelp";
import { useTranslation } from "../../i18n";

interface Props {
  state: RunSetupState;
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function ChangeContextSetup({ state, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <section className="setup-card">
      <p className="eyebrow">1. {t("wf.setup.changeContext")}</p>
      <h2><HelpLabel help="This explains what the Validation is evaluating. It is report metadata only: all options still use the same backend run trigger and Evidence flow." label={t("wf.setup.changeContext")}>{t("wf.setup.whatChanged")}</HelpLabel></h2>
      <label className="environment-select-field">
        <HelpLabel help="Choose the kind of change so the Report can say whether this was a manual sanity check, PR, branch, or release candidate. It does not create a separate trigger path.">{t("wf.setup.changeType")}</HelpLabel>
        <select value={state.changeKind} onChange={(event) => onChange({ changeKind: event.target.value as RunSetupState["changeKind"] })}>
        <option value="manual_check">{t("wf.setup.manualCheck")}</option>
        <option value="pull_request">{t("wf.setup.pullRequest")}</option>
        <option value="branch">{t("wf.setup.branch")}</option>
        <option value="release_candidate">{t("wf.setup.releaseCandidate")}</option>
        </select>
      </label>
      <label className="environment-select-field">
        <HelpLabel help="A human-readable pointer such as a PR number, branch name, or RC tag. It helps reviewers connect Report findings and Evidence back to the change under review.">{t("wf.setup.reference")}</HelpLabel>
        <input
          placeholder="PR #35, branch name, or RC tag"
          value={state.changeRef}
          onChange={(event) => onChange({ changeRef: event.target.value })}
        />
      </label>
      <label className="environment-select-field">
        <HelpLabel help="Short context for the agent and reviewer. Use it to explain why this Validation exists and what unusual behavior or risk the Report should pay attention to.">{t("wf.setup.summary")}</HelpLabel>
        <textarea
          placeholder="Short summary of the product change or manual check"
          rows={3}
          value={state.changeSummary}
          onChange={(event) => onChange({ changeSummary: event.target.value })}
        />
      </label>
    </section>
  );
}
