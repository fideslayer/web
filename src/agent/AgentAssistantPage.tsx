import { useSearchParams } from "react-router-dom";
import { useTranslation } from "../i18n";
import { CopilotChat } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";

export function AgentAssistantPage() {
  const [searchParams] = useSearchParams();
  const { t } = useTranslation();
  const isOnboarding = searchParams.get("onboarding") === "1";

  return (
    <section className="agent-assistant-page">
      <p className="eyebrow">FidesLayer assistant</p>
      <h2>Ask the FidesLayer agent</h2>
      <p className="agent-assistant-description">
        Ask questions about FidesLayer. Product tools and MCP-backed actions will be enabled in a later phase.
      </p>
      {isOnboarding ? (
        <div className="agent-proactive-welcome" role="status">
          <strong>{t("onboarding.agentWelcome")}</strong>
          <span>{t("onboarding.agentQuestion")}</span>
        </div>
      ) : null}
      <div className="agent-assistant-chat">
        <CopilotChat agentId="default" />
      </div>
    </section>
  );
}
