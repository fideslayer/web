import { Alert, Button, Stack, Text } from "@mantine/core";
import { Link } from "react-router-dom";
import { FidesButton } from "../../../components/FidesButton/FidesButton";
import { useTranslation } from "../../../i18n";

type ReportVersionActionsProps = {
  error: string | null;
  isCreating: boolean;
  isCreated: boolean;
  onCreate: () => void;
  returnPath: string;
};

export function ReportVersionActions({
  error,
  isCreating,
  isCreated,
  onCreate,
  returnPath,
}: ReportVersionActionsProps) {
  const { t } = useTranslation();

  return (
    <Stack align="flex-start" gap="xs">
      <Button component={Link} to={returnPath} variant="subtle">
        {t("ui.workspaceReports.backToReports")}
      </Button>
      <FidesButton
        loading={isCreating}
        type="button"
        variant="default"
        onClick={onCreate}
      >
        {t("ui.workspaceReports.createVersion")}
      </FidesButton>
      {isCreated ? (
        <Text aria-live="polite" c="green">
          {t("ui.workspaceReports.versionCreated")}
        </Text>
      ) : null}
      {error ? (
        <Alert color="red" role="alert">
          {error}
        </Alert>
      ) : null}
    </Stack>
  );
}
