import { isOneOf } from "../../../guards/type-guards"; // screenshot-policy: nonvisual-query-rewire
import type { RunSetupState } from "../runSetup";
import { Select } from "@mantine/core";
import { HelpLabel } from "./SetupHelp";
import { useTranslation } from "../../../i18n";
import { MarkdownEditor } from "../../MarkdownEditor/MarkdownEditor";

const CHANGE_KINDS = [
  "manual_check",
  "pull_request",
  "branch",
  "release_candidate",
] as const;

interface Props {
  state: RunSetupState;
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function ChangeContextSetup({ state, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <section className="setup-card">
      <p className="eyebrow">1. {t("wf.setup.changeContext")}</p>
      <h2>
        <HelpLabel
          help="This explains what the Validation is evaluating. It is report metadata only: all options still use the same backend run trigger and Evidence flow."
          label={t("wf.setup.changeContext")}
        >
          {t("wf.setup.whatChanged")}
        </HelpLabel>
      </h2>
      <label className="environment-select-field">
        <HelpLabel help="Choose the kind of change so the Report can say whether this was a manual sanity check, PR, branch, or release candidate. It does not create a separate trigger path.">
          {t("wf.setup.changeType")}
        </HelpLabel>
        <Select
          aria-label={t("wf.setup.changeType")}
          data={[
            { value: "manual_check", label: t("wf.setup.manualCheck") },
            { value: "pull_request", label: t("wf.setup.pullRequest") },
            { value: "branch", label: t("wf.setup.branch") },
            {
              value: "release_candidate",
              label: t("wf.setup.releaseCandidate"),
            },
          ]}
          value={state.changeKind}
          onChange={(value) => {
            if (value && isOneOf(value, CHANGE_KINDS))
              onChange({ changeKind: value });
          }}
        />
      </label>
      <label className="environment-select-field">
        <HelpLabel help="A human-readable pointer such as a PR number, branch name, or RC tag. It helps reviewers connect Report findings and Evidence back to the change under review.">
          {t("wf.setup.reference")}
        </HelpLabel>
        <input
          placeholder={t("wf.setup.reference")}
          value={state.changeRef}
          onChange={(event) => onChange({ changeRef: event.target.value })}
        />
      </label>
      <label className="environment-select-field">
        <HelpLabel help="Short context for the agent and reviewer. Use it to explain why this Validation exists and what unusual behavior or risk the Report should pay attention to.">
          {t("wf.setup.summary")}
        </HelpLabel>
        <MarkdownEditor
          ariaLabel={t("wf.setup.summary")}
          placeholder={t("wf.setup.summary")}
          minRows={3}
          value={state.changeSummary}
          onChange={(changeSummary) => onChange({ changeSummary })}
        />
      </label>
    </section>
  );
}
