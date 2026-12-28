import type { ReactNode } from "react";
import type { GroupedPluginDefinition } from "spatial-plugin-grid";
import type { useTranslation } from "../../../../i18n";
import type { ClockDashboardBlock } from "../../state/dashboard-state";
import { ClockBlock } from "./ClockBlock";

export function createClockPlugin(
  block: ClockDashboardBlock,
  t: ReturnType<typeof useTranslation>["t"],
): GroupedPluginDefinition {
  return {
    id: block.id,
    title: t("app.dashboard.clockAt", {
      timeZone: block.timeZone ?? t("app.dashboard.localTime"),
    }),
    home: block.home,
    allowedSizes: ["1x1"],
    render: (): ReactNode => <ClockBlock timeZone={block.timeZone} />,
  };
}
