import { useTranslation } from "../../../i18n";

type CapabilityRequestSummaryProps = {
  requestedCapabilities: string[];
};

export function CapabilityRequestSummary({
  requestedCapabilities,
}: CapabilityRequestSummaryProps) {
  const { t } = useTranslation();
  const requestedCapabilityLabels = requestedCapabilities.map((capability) =>
    capability === "read"
      ? t("ui.tokenAccess.readLabel")
      : capability === "write"
        ? t("ui.tokenAccess.writeLabel")
        : capability,
  );

  return (
    <div>
      <h5 id="token-access-review-title">
        {t("ui.tokenAccess.reviewRequestedTitle")}
      </h5>
      {requestedCapabilityLabels.length > 0 ? (
        <ul aria-labelledby="token-access-review-title">
          {requestedCapabilityLabels.map((capability) => (
            <li key={capability}>{capability}</li>
          ))}
        </ul>
      ) : (
        <p aria-labelledby="token-access-review-title">
          {t("ui.tokenAccess.none")}
        </p>
      )}
    </div>
  );
}
