import { useSearchParams } from "next/navigation";
import { UserFacingAgent } from "../../components/UserFacingAgent/UserFacingAgent";
import { DynamicDashboardGrid } from "./DynamicDashboardGrid";
import { SystemsPickerScreenshotFixture } from "./SystemsPickerScreenshotFixture";

// Deterministic route evidence only. The caller gates this entire component on
// screenshotMode; production layout is exclusively the agent checkpoint.
export function DashboardScreenshotFixture() {
  const params = useSearchParams();
  if (params?.get("dashboardFixture") === "systems-picker")
    return <SystemsPickerScreenshotFixture />;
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
      <UserFacingAgent />
    </DynamicDashboardGrid>
  );
}
