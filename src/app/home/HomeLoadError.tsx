import { Alert, Button, Stack, Text } from "@mantine/core";
import { useAuthSession } from "../../auth/session/auth-session";
import { useTranslation } from "../../i18n";
import { isUnauthorizedError } from "./home-resource-state";

// One failed load. A 401 says the session expired and offers sign-in; anything else
// keeps the connection copy and a retry.
export function HomeLoadError({
  error,
  isFetching,
  onRetry,
  section,
}: {
  error?: unknown;
  isFetching: boolean;
  onRetry: () => void;
  section: "overview" | "section";
}) {
  const { t } = useTranslation();
  const { login } = useAuthSession();

  if (isUnauthorizedError(error)) {
    return (
      <Alert color="red" role="alert" title={t("ui.home.sessionExpired")}>
        <Stack align="flex-start" gap="xs">
          <Text>{t("ui.home.sessionExpiredDescription")}</Text>
          <Button
            onClick={() => {
              void login({
                appState: { returnTo: globalThis.location.pathname },
              });
            }}
            variant="light"
          >
            {t("ui.home.signInAgain")}
          </Button>
        </Stack>
      </Alert>
    );
  }

  return (
    <Alert
      color="red"
      role="alert"
      title={t(
        section === "overview"
          ? "ui.home.loadFailed"
          : "ui.home.sectionLoadFailed",
      )}
    >
      <Stack align="flex-start" gap="xs">
        <Text>
          {t(
            section === "overview"
              ? "ui.home.loadFailedDescription"
              : "ui.home.sectionLoadFailedDescription",
          )}
        </Text>
        <Button loading={isFetching} onClick={onRetry} variant="light">
          {t("ui.home.retry")}
        </Button>
      </Stack>
    </Alert>
  );
}
