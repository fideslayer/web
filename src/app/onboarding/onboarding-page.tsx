import { userFacingAgentEnabled } from "../../agent/agentRuntime";
import Link from "next/link";
import { Info, Settings2, Sparkles } from "lucide-react";
import { workspaceUrlSegment } from "../../auth/workspace/workspace-url";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { selectAgentRuntimeAvailable } from "../../features/agent/agent-selectors";
import { useAppSelector } from "../hooks";
import { useTranslation } from "../../i18n";
import { APP_PATHS } from "../paths";
import "./onboarding.css";

export function OnboardingPage() {
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const selectedWorkspace = workspaces.find(
    ({ id }) => id === selectedWorkspaceId,
  );
  const newSystemPath = selectedWorkspace
    ? APP_PATHS.newSystem(workspaceUrlSegment(selectedWorkspace.name))
    : APP_PATHS.home;
  const { t } = useTranslation();
  const agentRuntimeAvailable = useAppSelector(selectAgentRuntimeAvailable);

  return (
    <section className="onboarding-page" aria-labelledby="onboarding-title">
      <div className="onboarding-header">
        <div>
          <p className="eyebrow">{t("onboarding.eyebrow")}</p>
          <h1 id="onboarding-title">{t("onboarding.title")}</h1>
          <p className="onboarding-description">
            {t(
              userFacingAgentEnabled
                ? "onboarding.description"
                : "onboarding.descriptionManual",
            )}
          </p>
        </div>
        <Link className="onboarding-back-link" href={APP_PATHS.home}>
          {t("onboarding.back")}
        </Link>
      </div>

      <div className="onboarding-options" aria-label={t("onboarding.options")}>
        {agentRuntimeAvailable ? (
          <article className="onboarding-choice onboarding-choice-guided">
            <div className="onboarding-choice-icon" aria-hidden="true">
              <Sparkles size={24} strokeWidth={2} />
            </div>
            <div className="onboarding-choice-content">
              <p className="onboarding-choice-label">
                {t("onboarding.guided.label")}
              </p>
              <h2>{t("onboarding.guided.title")}</h2>
              <p>{t("onboarding.guided.description")}</p>
              <Link
                className="onboarding-choice-action onboarding-choice-action-primary"
                href={`${APP_PATHS.assistant}?onboarding=1`}
              >
                {t("onboarding.guided.action")}
              </Link>
            </div>
          </article>
        ) : null}

        <article className="onboarding-choice onboarding-choice-manual">
          <div className="onboarding-choice-icon" aria-hidden="true">
            <Settings2 size={24} strokeWidth={2} />
          </div>
          <div className="onboarding-choice-content">
            <p className="onboarding-choice-label">
              {t("onboarding.manual.label")}
            </p>
            <h2>{t("onboarding.manual.title")}</h2>
            <p>{t("onboarding.manual.description")}</p>
            <Link className="onboarding-choice-action" href={newSystemPath}>
              {t("onboarding.manual.action")}
            </Link>
          </div>
        </article>
      </div>

      <p className="onboarding-note">
        <Info aria-hidden="true" size={16} strokeWidth={2} />
        {t("onboarding.note")}
      </p>
    </section>
  );
}
