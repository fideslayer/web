import type { ReactNode } from "react";
import type { GroupedPluginDefinition, PluginHome } from "spatial-plugin-grid";
import { FourActionGrid, type FourActions } from "./FourActionGrid";

export type FourActionGridPluginOptions<ActionId extends string = string> =
  Readonly<{
    id: string;
    home: PluginHome;
    ariaLabel: string;
    actions: FourActions<ActionId>;
    onAction?: (action: ActionId) => void;
  }>;

/**
 * Creates a generic titleless four-action Spatial Plugin Grid definition.
 * Consumers own labels, action IDs, icons, and behavior.
 */
export function createFourActionGridPlugin<ActionId extends string>(
  options: FourActionGridPluginOptions<ActionId>,
): GroupedPluginDefinition {
  return {
    id: options.id,
    // Spatial Plugin Grid needs a programmatic panel name; it is not rendered.
    title: options.ariaLabel,
    home: options.home,
    allowedSizes: ["1x1"],
    render: (): ReactNode => (
      <FourActionGrid actions={options.actions} onAction={options.onAction} />
    ),
  };
}
