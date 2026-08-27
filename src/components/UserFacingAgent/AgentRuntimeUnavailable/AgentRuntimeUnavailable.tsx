import { FidesButton } from "../../FidesButton/FidesButton";
import { useTranslation, type TranslationKey } from "../../../i18n";
import type { AgentConnectionStatus } from "../../../features/agent/agent-types";
import { UserFacingAgentShell } from "../UserFacingAgentShell";
import "./agent-runtime-unavailable.css";

type AgentRecoveryCopy = {
  action: TranslationKey;
  detail: TranslationKey;
  title: TranslationKey;
};

const UNAVAILABLE_COPY: AgentRecoveryCopy = {
  action: "agent.recovery.reconnect",
  detail: "agent.recovery.unavailable.detail",
  title: "agent.recovery.unavailable.title",
};

const RECOVERY_COPY: Partial<Record<AgentConnectionStatus, AgentRecoveryCopy>> =
  {
    "consent-required": {
      action: "agent.recovery.reconnect",
      detail: "agent.recovery.consent.detail",
      title: "agent.recovery.consent.title",
    },
    connecting: {
      action: "agent.recovery.connecting.action",
      detail: "agent.recovery.connecting.detail",
      title: "agent.recovery.connecting.title",
    },
    "network-error": {
      action: "agent.recovery.reconnect",
      detail: "agent.recovery.network.detail",
      title: "agent.recovery.network.title",
    },
    "session-expired": {
      action: "agent.recovery.reconnect",
      detail: "agent.recovery.session.detail",
      title: "agent.recovery.session.title",
    },
    unavailable: {
      action: "agent.recovery.reconnect",
      detail: "agent.recovery.unavailable.detail",
      title: "agent.recovery.unavailable.title",
    },
  };

export function AgentRuntimeUnavailable({
  onReconnect,
  status,
}: {
  onReconnect: () => void;
  status: AgentConnectionStatus;
}) {
  const { t } = useTranslation();
  const copy = RECOVERY_COPY[status] ?? UNAVAILABLE_COPY;
  const isConnecting = status === "connecting";

  return (
    <UserFacingAgentShell status={t(copy.title)}>
      <div
        className="agent-runtime-unavailable"
        role="status"
        aria-live="polite"
      >
        <h3>{t(copy.title)}</h3>
        <p>{t(copy.detail)}</p>
        <FidesButton
          disabled={isConnecting}
          type="button"
          onClick={onReconnect}
        >
          {t(copy.action)}
        </FidesButton>
      </div>
    </UserFacingAgentShell>
  );
}
