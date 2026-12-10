"use client";

import dynamic from "next/dynamic";

const RunVerdictPage = dynamic(
  async () =>
    import("../../../../../../src/app/systems/[systemId]/runs/[runId]/verdict/RunVerdictPage").then(
      (module) => module.RunVerdictPage,
    ),
  {
    ssr: false,
  },
);

export default function RunVerdictClient() {
  return <RunVerdictPage />;
}
