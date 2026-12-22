import { Alert, Stack, Text, TextInput, Title } from "@mantine/core";
import { useEffect, useState } from "react";
import type { SystemReport } from "../../api";
import { useTranslation } from "../../i18n";
import { isRecord } from "../../guards/type-guards";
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
  initialReport?: SystemReport;
  onSave: (
    report: Pick<SystemReport, "name" | "description" | "template">,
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
    initialReport
      ? reportBlocksFromTemplate(templateRecord(initialReport))
      : [],
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(initialReport?.name ?? "");
    setDescription(initialReport?.description ?? "");
    setBlocks(
      initialReport
        ? reportBlocksFromTemplate(templateRecord(initialReport))
        : [],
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
      <Stack>
        <TextInput
          label={t("ui.workspaceReports.form.name")}
          required
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
        />
        <Stack gap="xs">
          <Text fw={500} size="sm">
            {t("ui.workspaceReports.form.description")}
          </Text>
          <MarkdownEditor
            ariaLabel={t("ui.workspaceReports.form.description")}
            minRows={3}
            value={description}
            onChange={setDescription}
          />
        </Stack>
        <section className="workspace-report-template">
          <Title order={2}>{t("ui.workspaceReports.form.template")}</Title>
          <Text className="muted">
            {t("ui.workspaceReports.form.templateDescription")}
          </Text>
          <ReportTemplateEditor blocks={blocks} onChange={setBlocks} />
        </section>
        {error ? (
          <Alert color="red" role="alert">
            {error}
          </Alert>
        ) : null}
        <FidesButton loading={busy} type="submit">
          {busy
            ? t("ui.workspaceReports.form.saving")
            : t("ui.workspaceReports.form.save")}
        </FidesButton>
      </Stack>
    </form>
  );
}

function templateRecord(report: SystemReport): Record<string, unknown> {
  return isRecord(report.template) ? report.template : {};
}
