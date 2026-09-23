import type { ReactNode } from "react";
import type { PluginDefinition } from "spatial-plugin-grid";
import type { useTranslation } from "../../../../i18n";
import type { QuickActionsDashboardBlock } from "../../dashboard-state";
import { QuickActionsBlock } from "./QuickActionsBlock";

type QuickActionId =
  "create-flow" | "run-system" | "review-reports" | "inspect-runs";

export type QuickActionsPluginOptions = {
  onAction?: (action: QuickActionId) => void;
};

/**
 * Creates the reusable four-button dashboard plugin definition.
 *
 * @param block - Validated dashboard-state entry that fixes the grid identity.
 * @param t - Typed dashboard translation function.
 * @param options - Optional consumer callback for selected actions.
 * @returns A spatial-plugin-grid definition for the block.
 */
export function createQuickActionsPlugin(
  block: QuickActionsDashboardBlock,
  t: ReturnType<typeof useTranslation>["t"],
  options: QuickActionsPluginOptions = {},
): PluginDefinition {
  return {
    id: block.id,
    title: t("app.dashboard.quickActions.title"),
    home: block.home,
    allowedSizes: ["1x1"],
    render: (): ReactNode => <QuickActionsBlock onAction={options.onAction} />,
  };
}
