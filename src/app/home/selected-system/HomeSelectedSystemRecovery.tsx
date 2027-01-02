import { Alert, Button, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../i18n";

type HomeSelectedSystemRecoveryProperties = {
  onReturnToSystems: () => void;
};

export function HomeSelectedSystemRecovery({
  onReturnToSystems,
}: HomeSelectedSystemRecoveryProperties) {
  const { t } = useTranslation();

  return (
    <section
      className="system-home"
      aria-labelledby="home-selected-system-title"
    >
      <div className="page-header">
        <p className="eyebrow">{t("ui.home.selectedSystem")}</p>
        <h2 id="home-selected-system-title">
          {t("ui.home.selectedSystemUnavailable")}
        </h2>
      </div>
      <Alert
        color="yellow"
        role="alert"
        title={t("ui.home.selectedSystemUnavailable")}
      >
        <Stack align="flex-start" gap="xs">
          <Text>{t("ui.home.selectedSystemUnavailableDescription")}</Text>
          <Button onClick={onReturnToSystems} variant="light">
            {t("ui.home.returnToSystems")}
          </Button>
        </Stack>
      </Alert>
    </section>
  );
}
