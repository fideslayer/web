import type { ReactNode } from "react";
import type { GroupedPluginDefinition } from "spatial-plugin-grid";
import type { FourActionsDashboardBlock } from "../../dashboard-state";
import { FourActions } from "./FourActions";

export function createFourActionsPlugin(
  block: FourActionsDashboardBlock,
): GroupedPluginDefinition {
  const [first, second, third, fourth] = block.actions;
  return {
    id: block.id,
    // Accessible panel name only; the surface is intentionally titleless.
    title: block.title,
    home: block.home,
    allowedSizes: ["1x1"],
    render: (): ReactNode => (
      <FourActions
        labels={[first.label, second.label, third.label, fourth.label]}
      />
    ),
  };
}
