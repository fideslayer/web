"use client";

import dynamic from "next/dynamic";

const RunVerdictPage = dynamic(
  async () =>
    import("../../../../../../src/app/systems/[systemId]/runs/[runId]/verdict/coverage-section/CoverageSection").then(
      (module) => module.CoverageSection,
    ),
  {
    ssr: false,
  },
);

export default function RunVerdictClient() {
  return <RunVerdictPage />;
}
