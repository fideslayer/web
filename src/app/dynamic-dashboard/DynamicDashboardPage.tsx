import { lazy, Suspense } from "react";
import { AgentRuntimeUnavailable } from "../../components/UserFacingAgent/AgentRuntimeUnavailable/AgentRuntimeUnavailable";
import { userFacingAgentEnabled } from "../../agent/agentRuntime";
import { screenshotMode } from "../../env";
import {
  selectAgentRuntimeAvailable,
  selectAgentStatus,
} from "../../features/agent/agent-selectors";
import { agentReconnectRequested } from "../../features/agent/agent-slice";
import { useAppDispatch, useAppSelector } from "../hooks";
import { DynamicDashboardGrid } from "./DynamicDashboardGrid";

const LazyDashboardScreenshotFixture = lazy(async () => {
  const module = await import("./DashboardScreenshotFixture");
  return { default: module.DashboardScreenshotFixture };
});
const LazyAgentDashboardGrid = lazy(async () => {
  const module = await import("./AgentDashboardGrid");
  return { default: module.AgentDashboardGrid };
});
const LazyUserFacingAgent = lazy(async () => {
  const module =
    await import("../../components/UserFacingAgent/UserFacingAgent");
  return { default: module.UserFacingAgent };
});

export function DynamicDashboardPage() {
  const dispatch = useAppDispatch();
  const available = useAppSelector(selectAgentRuntimeAvailable);
  const status = useAppSelector(selectAgentStatus);
  if (screenshotMode)
    return (
      <Suspense fallback={<DynamicDashboardGrid />}>
        <LazyDashboardScreenshotFixture />
      </Suspense>
    );
  if (!userFacingAgentEnabled) return <DynamicDashboardGrid />;
  if (available)
    return (
      <Suspense fallback={<DynamicDashboardGrid />}>
        <LazyAgentDashboardGrid>
          <LazyUserFacingAgent />
        </LazyAgentDashboardGrid>
      </Suspense>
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
