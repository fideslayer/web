import { isOneOf } from "../../type-guards"; // screenshot-policy: nonvisual-query-rewire
import type { RunSetupState } from "./runSetup";
import { Select } from "@mantine/core";
import { HelpLabel } from "./SetupHelp";
import { useTranslation } from "../../i18n";
import { MarkdownEditor } from "../MarkdownEditor/MarkdownEditor";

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
          help={t("ui.setup.help.changeContext")}
          label={t("wf.setup.changeContext")}
        >
          {t("wf.setup.whatChanged")}
        </HelpLabel>
      </h2>
      <label className="environment-select-field">
        <HelpLabel help={t("ui.setup.help.changeType")}>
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
        <HelpLabel help={t("ui.setup.help.reference")}>
          {t("wf.setup.reference")}
        </HelpLabel>
        <input
          placeholder={t("wf.setup.reference")}
          value={state.changeRef}
          onChange={(event) => onChange({ changeRef: event.target.value })}
        />
      </label>
      <label className="environment-select-field">
        <HelpLabel help={t("ui.setup.help.summary")}>
          {t("wf.setup.summary")}
        </HelpLabel>
        <MarkdownEditor
          ariaLabel={t("wf.setup.summary")}
          placeholder={t("ui.setup.summaryPlaceholder")}
          minRows={3}
          value={state.changeSummary}
          onChange={(changeSummary) => onChange({ changeSummary })}
        />
      </label>
    </section>
  );
}
