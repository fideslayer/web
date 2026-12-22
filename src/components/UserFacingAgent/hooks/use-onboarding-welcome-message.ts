import { useMemo } from "react";
import { useTranslation } from "../../../i18n";

export function useOnboardingWelcomeMessage(threadId: string | undefined) {
  const { t } = useTranslation();
  return useMemo(
    () => ({
      id: `onboarding-welcome-${threadId}`,
      role: "assistant" as const,
      content: `${t("onboarding.agentWelcome")}\n${t("onboarding.agentQuestion")}`,
    }),
    [t, threadId],
  );
}
