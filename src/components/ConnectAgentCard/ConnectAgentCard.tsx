import { useTranslation } from "../../i18n";
import { AgentPrompt } from "../AgentPrompt/AgentPrompt";

// The same address the docs publish at https://docs.fideslayer.com/connect-your-agent/.
export const FIDESLAYER_MCP_URL = "https://mcp.fideslayer.com/mcp";
export const CONNECT_AGENT_DOCS_URL =
  "https://docs.fideslayer.com/connect-your-agent/";

// First-run card on the empty workspace home: where to point an agent and what to tell it.
export function ConnectAgentCard() {
  const { t } = useTranslation();
  const prompt = t("ui.connectAgent.prompt", { url: FIDESLAYER_MCP_URL });

  return (
    <section
      aria-labelledby="connect-agent-title"
      className="empty-state-card connect-agent-card"
    >
      <h3 id="connect-agent-title">{t("ui.connectAgent.title")}</h3>
      <p className="muted">{t("ui.connectAgent.description")}</p>
      <dl className="connect-agent-fields">
        <dt>{t("ui.connectAgent.urlLabel")}</dt>
        <dd>
          <code>{FIDESLAYER_MCP_URL}</code>
        </dd>
        <dt>{t("ui.connectAgent.promptLabel")}</dt>
        <dd>
          <code>{prompt}</code>
        </dd>
      </dl>
      <div className="connect-agent-actions">
        <AgentPrompt prompt={prompt} />
        <a
          href={CONNECT_AGENT_DOCS_URL}
          rel="noopener noreferrer"
          target="_blank"
        >
          {t("ui.connectAgent.docs")}
        </a>
      </div>
    </section>
  );
}
