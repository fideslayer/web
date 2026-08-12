import { useTranslation } from "../../i18n";
import type { Evidence } from "../../api";

type Translator = ReturnType<typeof useTranslation>["t"];

export function artifactStatusLabel(
  status: Evidence["artifact_status"],
  t: Translator,
) {
  if (status === "ready") return t("ui.coverage.reasonReady");
  if (status === "warning") return t("ui.report.headlineIncomplete");
  if (status === "blocked") return t("ui.report.headlineBlocked");
  return t("ui.report.requiredEvidence");
}
