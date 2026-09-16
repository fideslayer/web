import { UserFacingAgent } from "../../components/UserFacingAgent/UserFacingAgent";
import { AgentRuntimeUnavailable } from "../../components/UserFacingAgent/AgentRuntimeUnavailable/AgentRuntimeUnavailable";
import { screenshotMode } from "../../env";
import {
  selectAgentRuntimeAvailable,
  selectAgentStatus,
} from "../../features/agent/agent-selectors";
import { agentReconnectRequested } from "../../features/agent/agent-slice";
import { useAppDispatch, useAppSelector } from "../hooks";
import { DynamicDashboardGrid } from "./DynamicDashboardGrid";

export function DynamicDashboardPage() {
  const dispatch = useAppDispatch();
  const available = useAppSelector(selectAgentRuntimeAvailable);
  const status = useAppSelector(selectAgentStatus);
  return (
    <DynamicDashboardGrid>
      {available || screenshotMode ? (
        <UserFacingAgent />
      ) : (
        <AgentRuntimeUnavailable
          status={status}
          onReconnect={() => dispatch(agentReconnectRequested())}
        />
      )}
    </DynamicDashboardGrid>
  );
}
