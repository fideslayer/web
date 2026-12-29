import { Alert, Group, Loader, Text } from "@mantine/core";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { APP_PATHS } from "../../../../../../paths";
import { useRunEvidenceQuery } from "../../../../../../queries/runDetails";
import { useTranslation } from "../../../../../../../i18n";
import { useApproverLine } from "../../../../../../../components/CoverageVerdict/use-approver-line";
import { metadataColumns, type RunMetadataRow } from "./run-metadata-columns";
import { safeDecode, withSearch } from "./metadata-links";
import {
  runMetadataText,
  type RunMetadataTranslationKey,
} from "./run-metadata.translation";
import "./run-metadata-page.css";
import "../report-rtl.css";

export function RunMetadataPage() {
  const { locale } = useTranslation();
  const t = (key: RunMetadataTranslationKey) => runMetadataText(locale, key);
  const parameters = useParams<Record<string, string>>() ?? {};
  const systemId = safeDecode(parameters.systemId ?? "");
  const runId = safeDecode(parameters.runId ?? "");
  const evidenceQuery = useRunEvidenceQuery(runId);
  const approver = useApproverLine(evidenceQuery.data);
  const columns = metadataColumns(evidenceQuery.data, locale, approver);
  // TODO(#953): after web#999 merges, use the shared helper in report/report-links.ts
  // The report reads its gate from ?sha=, so keep the query string.
  const hasRows = Object.values(columns).some((rows) => rows.length > 0);
  const search = useSearchParams()?.toString() ?? "";
  const reportHref = withSearch(
    `${APP_PATHS.systemRun(systemId, runId)}/report`,
    search,
  );
  const sections: {
    titleKey: RunMetadataTranslationKey;
    rows: RunMetadataRow[];
  }[] = [
    { titleKey: "ui.runMetadata.column.run", rows: columns.run },
    {
      titleKey: "ui.runMetadata.column.timingAndCost",
      rows: columns.timingAndCost,
    },
    {
      titleKey: "ui.runMetadata.column.evidenceAndReview",
      rows: columns.evidenceAndReview,
    },
  ];

  return (
    <section className="run-metadata-page" aria-labelledby="run-metadata-title">
      <div className="run-metadata-rule-heavy" />
      <h1 className="run-metadata-title" id="run-metadata-title">
        {t("ui.runMetadata.title")}
      </h1>
      <p className="run-metadata-subtitle">{t("ui.runMetadata.subtitle")}</p>
      {evidenceQuery.isPending ? (
        <Group aria-live="polite" gap="xs" role="status">
          <Loader size="sm" />
          <Text c="dimmed">{t("ui.runMetadata.loading")}</Text>
        </Group>
      ) : evidenceQuery.isError ? (
        <Alert color="red" role="alert" title={t("ui.runMetadata.loadFailed")}>
          {t("ui.runMetadata.loadFailedDescription")}
        </Alert>
      ) : !hasRows ? (
        <Text c="dimmed" role="status">
          {t("ui.runMetadata.empty")}
        </Text>
      ) : (
        <div className="run-metadata-columns">
          {sections.map((section) => (
            <div className="run-metadata-column" key={section.titleKey}>
              <h2 className="run-metadata-column-title">
                {t(section.titleKey)}
              </h2>
              <dl className="run-metadata-list">
                {section.rows.map((row) => (
                  <div className="run-metadata-row" key={row.labelKey}>
                    <dt className="run-metadata-label">{t(row.labelKey)}</dt>
                    <dd className="run-metadata-value">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      )}
      <Link className="run-metadata-back" href={reportHref}>
        {t("ui.runMetadata.back")}
      </Link>
    </section>
  );
}
