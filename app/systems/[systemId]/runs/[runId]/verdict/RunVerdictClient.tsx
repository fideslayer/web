"use client";

import { lazy, Suspense } from "react";

// The verdict page and its copy load only when this route renders.
const RunVerdictPage = lazy(async () => {
  const module =
    await import("../../../../../../src/app/systems/[systemId]/runs/[runId]/verdict/RunVerdictPage");
  return { default: module.RunVerdictPage };
});

export default function RunVerdictClient() {
  return (
    <Suspense fallback={null}>
      <RunVerdictPage />
    </Suspense>
  );
}
