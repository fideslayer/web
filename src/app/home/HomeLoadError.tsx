import { useEffect, useState } from "react";
import { Alert, Button, Stack, Text } from "@mantine/core";
import { ApiError } from "../../api-client/apiClient";
import { useAuthSession } from "../../auth/session/auth-session";
import { useTranslation } from "../../i18n";
import { registryTraceId } from "../systems/[systemId]/runs/[runId]/verdict/coverage-section/error-state/coverage-error-cause";
import { isUnauthorizedError } from "./home-resource-state";

// One failed load. A 401 says the session expired and offers sign-in; anything else
// keeps a retry. Both show a trace code and log it, never the response body.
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
  // One code per mounted error, so the message and the log line match.
  const [localCode] = useState(newTraceCode);
  const status = error instanceof ApiError ? error.status : null;
  const traceCode =
    (error instanceof ApiError ? registryTraceId(error.body) : null) ??
    localCode;
  useEffect(() => {
    console.error("[home] overview not shown", { traceCode, section, status });
  }, [traceCode, section, status]);

  const footer = (
    <>
      <Text>{t("ui.home.errorCheer")}</Text>
      <Text c="dimmed" size="sm">
        {t("ui.home.traceCode", { code: traceCode })}
      </Text>
    </>
  );

  if (isUnauthorizedError(error)) {
    return (
      <Alert color="red" role="alert" title={t("ui.home.sessionExpired")}>
        <Stack align="flex-start" gap="xs">
          <Text>{t("ui.home.sessionExpiredDescription")}</Text>
          {footer}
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
        {footer}
        <Button loading={isFetching} onClick={onRetry} variant="light">
          {t("ui.home.retry")}
        </Button>
      </Stack>
    </Alert>
  );
}

function newTraceCode() {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}
