import { lazy, Suspense, type ReactNode } from "react";
import type { GroupedPluginDefinition } from "spatial-plugin-grid";
import type { FourActionsDashboardBlock } from "../../state/dashboard-state";
import { FourActionsBlock } from "./FourActionsBlock";

const LazyFourActions = lazy(async () => {
  const module = await import("./FourActions");
  return { default: module.FourActions };
});

export function createFourActionsPlugin(
  block: FourActionsDashboardBlock,
): GroupedPluginDefinition {
  const [first, second, third, fourth] = block.actions;
  const labels = [
    first.label,
    second.label,
    third.label,
    fourth.label,
  ] as const;
  return {
    id: block.id,
    // Accessible panel name only; the surface is intentionally titleless.
    title: block.title,
    home: block.home,
    allowedSizes: ["1x1"],
    render: (): ReactNode => (
      <Suspense
        fallback={
          <FourActionsBlock labels={labels} disabled onAction={() => {}} />
        }
      >
        <LazyFourActions labels={labels} />
      </Suspense>
    ),
  };
}
