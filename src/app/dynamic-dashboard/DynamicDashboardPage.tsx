import { UserFacingAgent } from "../../components/UserFacingAgent/UserFacingAgent";
import { AgentRuntimeUnavailable } from "../../components/UserFacingAgent/AgentRuntimeUnavailable/AgentRuntimeUnavailable";
import { userFacingAgentEnabled } from "../../agent/agentRuntime";
import { screenshotMode } from "../../env";
import {
  selectAgentRuntimeAvailable,
  selectAgentStatus,
} from "../../features/agent/agent-selectors";
import { agentReconnectRequested } from "../../features/agent/agent-slice";
import { useAppDispatch, useAppSelector } from "../hooks";
import { DashboardScreenshotFixture } from "./DashboardScreenshotFixture";
import { AgentDashboardGrid } from "./AgentDashboardGrid";
import { DynamicDashboardGrid } from "./DynamicDashboardGrid";

export function DynamicDashboardPage() {
  const dispatch = useAppDispatch();
  const available = useAppSelector(selectAgentRuntimeAvailable);
  const status = useAppSelector(selectAgentStatus);
  if (screenshotMode) return <DashboardScreenshotFixture />;
  if (!userFacingAgentEnabled) return <DynamicDashboardGrid />;
  if (available)
    return (
      <AgentDashboardGrid>
        <UserFacingAgent />
      </AgentDashboardGrid>
    );
  return (
    <DynamicDashboardGrid>
      <AgentRuntimeUnavailable
        status={status}
        onReconnect={() => dispatch(agentReconnectRequested())}
      />
    </DynamicDashboardGrid>
  );
}
