import { useSearchParams } from "next/navigation";
import { UserFacingAgent } from "../../components/UserFacingAgent/UserFacingAgent";
import { userFacingAgentEnabled } from "../../agent/agentRuntime";
import { DynamicDashboardGrid } from "./DynamicDashboardGrid";

// Deterministic route evidence only. The caller gates this entire component on
// screenshotMode; production layout is exclusively the agent checkpoint.
export function DashboardScreenshotFixture() {
  const params = useSearchParams();
  return (
    <DynamicDashboardGrid
      blocks={
        params?.get("dashboardFixture") === "clock"
          ? [
              {
                id: "clock-fixture",
                type: "clock",
                home: params?.get("clockHome") === "12" ? "12" : "11",
                timeZone: "UTC",
              },
            ]
          : []
      }
    >
      {userFacingAgentEnabled ? <UserFacingAgent /> : null}
    </DynamicDashboardGrid>
  );
}
