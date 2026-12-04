import { useTranslation } from "../../i18n";
import type { Evidence } from "../../api";

type Translator = ReturnType<typeof useTranslation>["t"];

export function artifactStatusLabel(
  status: Evidence["artifact_status"],
  t: Translator,
) {
  if (status === "ready") return t("ui.run.evidenceReady");
  if (status === "warning") return t("ui.run.evidencePartial");
  if (status === "blocked") return t("ui.run.evidenceBlocked");
  return t("ui.run.evidenceMissing");
}
