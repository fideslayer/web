// screenshot-policy: nonvisual-query-rewire (Registry report type only)
import type { SystemReport } from "../../../api";
import { useTranslation } from "../../../i18n";
import type { RunSetupState } from "../runSetup";
import { HelpLabel } from "./SetupHelp";

interface Props {
  reports: SystemReport[];
  state: RunSetupState;
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function ReportContractSetup({ reports, state, onChange }: Props) {
  const { t } = useTranslation();
  const selected = new Set(state.selectedReportIds);
  const toggle = (reportId: string) =>
    onChange({
      selectedReportIds: selected.has(reportId)
        ? state.selectedReportIds.filter((id) => id !== reportId)
        : [...state.selectedReportIds, reportId],
    });

  return (
    <section className="setup-card">
      <p className="eyebrow">{t("ui.workspaceReports.setup.eyebrow")}</p>
      <h2>
        <HelpLabel help={t("ui.workspaceReports.setup.help")}>
          {t("ui.workspaceReports.setup.title")}
        </HelpLabel>
      </h2>
      <p className="muted">{t("ui.workspaceReports.setup.description")}</p>
      {reports.length ? (
        <div
          className="flow-bundle-list"
          aria-label={t("ui.workspaceReports.setup.availableAria")}
        >
          {reports.map((report) => (
            <label className="check-row flow-bundle-row" key={report.id}>
              <input
                checked={selected.has(report.id)}
                type="checkbox"
                onChange={() => toggle(report.id)}
              />
              <span>
                <strong>{report.name}</strong>
                <small>
                  {report.description ||
                    t("ui.workspaceReports.setup.defaultDescription")}
                </small>
              </span>
            </label>
          ))}
        </div>
      ) : (
        <p className="muted">{t("ui.workspaceReports.setup.empty")}</p>
      )}
    </section>
  );
}
