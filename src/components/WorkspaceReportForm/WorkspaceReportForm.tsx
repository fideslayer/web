import { useEffect, useState } from "react";
import type { WorkspaceReport } from "../../api";
import { useTranslation } from "../../i18n";
import { FidesButton } from "../FidesButton/FidesButton";
import { MarkdownEditor } from "../MarkdownEditor/MarkdownEditor";
import { ReportTemplateEditor } from "../ReportTemplateEditor/ReportTemplateEditor";
import "./workspace-report-form.css";
import {
  reportBlocksFromTemplate,
  reportBlocksToTemplate,
} from "../ReportTemplateEditor/reportTemplate";
import type { ReportTemplateBlock } from "../ReportTemplateEditor/reportTemplate";

export interface WorkspaceReportFormProps {
  initialReport?: WorkspaceReport;
  onSave: (
    report: Pick<WorkspaceReport, "name" | "description" | "template">,
  ) => Promise<void> | void;
}

export function WorkspaceReportForm({
  initialReport,
  onSave,
}: WorkspaceReportFormProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(initialReport?.name ?? "");
  const [description, setDescription] = useState(
    initialReport?.description ?? "",
  );
  const [blocks, setBlocks] = useState<ReportTemplateBlock[]>(() =>
    initialReport ? reportBlocksFromTemplate(initialReport.template) : [],
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(initialReport?.name ?? "");
    setDescription(initialReport?.description ?? "");
    setBlocks(
      initialReport ? reportBlocksFromTemplate(initialReport.template) : [],
    );
  }, [initialReport]);

  return (
    <form
      className="workspace-report-form"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError(null);
        try {
          await onSave({
            name: name.trim(),
            description: description.trim() || null,
            template: reportBlocksToTemplate(blocks) ?? { blocks: [] },
          });
        } catch (error_) {
          setError(error_ instanceof Error ? error_.message : String(error_));
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        <span>{t("ui.workspaceReports.form.name")}</span>
        <input
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <label>
        <span>{t("ui.workspaceReports.form.description")}</span>
        <MarkdownEditor
          ariaLabel={t("ui.workspaceReports.form.description")}
          minRows={3}
          value={description}
          onChange={setDescription}
        />
      </label>
      <section className="workspace-report-template">
        <h2>{t("ui.workspaceReports.form.template")}</h2>
        <p className="muted">
          {t("ui.workspaceReports.form.templateDescription")}
        </p>
        <ReportTemplateEditor blocks={blocks} onChange={setBlocks} />
      </section>
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
      <FidesButton loading={busy} type="submit">
        {busy
          ? t("ui.workspaceReports.form.saving")
          : t("ui.workspaceReports.form.save")}
      </FidesButton>
    </form>
  );
}
