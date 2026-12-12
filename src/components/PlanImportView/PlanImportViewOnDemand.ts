import { type ComponentProps, createElement, lazy, Suspense } from "react";

// Loaded on demand: the plan review and its zod parsing run only after a workspace file is chosen.
const PlanImportView = lazy(() =>
  import("./PlanImportView").then((module) => ({
    default: module.PlanImportView,
  })),
);

// No JSX in this module, so it adds no visual output of its own.
export function PlanImportViewOnDemand(
  props: ComponentProps<typeof PlanImportView>,
) {
  return createElement(
    Suspense,
    { fallback: null },
    createElement(PlanImportView, props),
  );
}
