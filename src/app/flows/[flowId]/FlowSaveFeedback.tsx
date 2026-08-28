import { Alert, Text } from "@mantine/core";
import { useTranslation } from "../../../i18n";

type FlowSaveFeedbackProps = {
  error: string | null;
  saved: boolean;
  versionCreated: boolean;
};

export function FlowSaveFeedback({
  error,
  saved,
  versionCreated,
}: FlowSaveFeedbackProps) {
  const { t } = useTranslation();

  return (
    <>
      {error ? (
        <Alert color="red" role="alert">
          {error}
        </Alert>
      ) : null}
      {saved ? (
        <Alert color="green" role="status">
          {t("ui.flow.saved")}
        </Alert>
      ) : null}
      {versionCreated ? (
        <Text aria-live="polite" c="green">
          {t("ui.flow.versionCreated")}
        </Text>
      ) : null}
    </>
  );
}
