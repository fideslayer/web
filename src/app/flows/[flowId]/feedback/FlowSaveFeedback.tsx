import { Alert, Text } from "@mantine/core";
import { useTranslation } from "../../../../i18n";

type FlowSaveFeedbackProps = {
  error: string | null;
  versionCreated: boolean;
};

export function FlowSaveFeedback({
  error,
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
      {versionCreated ? (
        <Text aria-live="polite" c="green">
          {t("ui.flow.versionCreated")}
        </Text>
      ) : null}
    </>
  );
}
