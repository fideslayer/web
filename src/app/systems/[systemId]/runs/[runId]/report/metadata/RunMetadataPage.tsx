import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { APP_PATHS } from "../../../../../../paths";
import { useRunEvidenceQuery } from "../../../../../../queries/runDetails";
import { AppHeader } from "../../../../../../AppHeader/AppHeader";
import { useTranslation } from "../../../../../../../i18n";
import { metadataColumns, type RunMetadataRow } from "./run-metadata-columns";
import { withSearch } from "./metadata-links";
import {
  runMetadataText,
  type RunMetadataTranslationKey,
} from "./run-metadata.translation";
import "./run-metadata-page.css";

export function RunMetadataPage() {
  const { locale } = useTranslation();
  const t = (key: RunMetadataTranslationKey) => runMetadataText(locale, key);
  const parameters = useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(parameters.systemId ?? "");
  const runId = decodeURIComponent(parameters.runId ?? "");
  const evidenceQuery = useRunEvidenceQuery(runId);
  const columns = metadataColumns(evidenceQuery.data);
  // TODO(#953): after web#999 merges, use the shared helper in report/report-links.ts
  // The report reads its gate from ?sha=, so keep the query string.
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
      <AppHeader />
      <div className="run-metadata-rule-heavy" />
      <h1 className="run-metadata-title" id="run-metadata-title">
        {t("ui.runMetadata.title")}
      </h1>
      <div className="run-metadata-columns">
        {sections.map((section) => (
          <div className="run-metadata-column" key={section.titleKey}>
            <h2 className="run-metadata-column-title">{t(section.titleKey)}</h2>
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
      <Link className="run-metadata-back" href={reportHref}>
        {t("ui.runMetadata.back")}
      </Link>
    </section>
  );
}
