/* eslint-disable i18next/no-literal-string */
import type { WorkspaceReport } from "../../api";
import type { RunSetupState } from "./runSetup";
import { HelpLabel } from "./SetupHelp";

interface Props {
  reports: WorkspaceReport[];
  state: RunSetupState;
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function ReportContractSetup({ reports, state, onChange }: Props) {
  const selected = new Set(state.selectedReportIds);
  const toggle = (reportId: string) =>
    onChange({
      selectedReportIds: selected.has(reportId)
        ? state.selectedReportIds.filter((id) => id !== reportId)
        : [...state.selectedReportIds, reportId],
    });

  return (
    <section className="setup-card">
      <p className="eyebrow">4. Report</p>
      <h2>
        <HelpLabel help="Choose at least one saved workspace Report. Its questions and evidence requirements are attached to the new Validation.">
          Select reports
        </HelpLabel>
      </h2>
      <p className="muted">
        Reports are reusable. Edit or create them outside this run setup.
      </p>
      {reports.length ? (
        <div
          className="flow-bundle-list"
          aria-label="Available workspace reports"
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
                  {report.description || "Reusable report template"}
                </small>
              </span>
            </label>
          ))}
        </div>
      ) : (
        <p className="muted">
          No workspace reports exist yet. Create a report before starting this
          Validation.
        </p>
      )}
    </section>
  );
}
