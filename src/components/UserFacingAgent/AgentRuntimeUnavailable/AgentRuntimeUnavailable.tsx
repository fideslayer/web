/* eslint-disable i18next/no-literal-string */

import { FidesButton } from "../../FidesButton/FidesButton";
import { UserFacingAgentShell } from "../UserFacingAgentShell";
import "./agent-runtime-unavailable.css";

export function AgentRuntimeUnavailable({
  onReconnect,
}: {
  onReconnect: () => void;
}) {
  return (
    <UserFacingAgentShell status="Action needed">
      <div
        className="agent-runtime-unavailable"
        role="status"
        aria-live="polite"
      >
        <h3>Reconnect the assistant</h3>
        <p>
          FidesLayer could not obtain permission to use the assistant. Your
          workspace is still available.
        </p>
        <FidesButton type="button" onClick={onReconnect}>
          Reconnect assistant
        </FidesButton>
      </div>
    </UserFacingAgentShell>
  );
}
