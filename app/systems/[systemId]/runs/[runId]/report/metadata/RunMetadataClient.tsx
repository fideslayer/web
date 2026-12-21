"use client";

import dynamic from "next/dynamic";

const RunMetadataPage = dynamic(
  async () =>
    import("../../../../../../../src/app/systems/[systemId]/runs/[runId]/report/metadata/RunMetadataPage").then(
      (module) => module.RunMetadataPage,
    ),
  {
    ssr: false,
  },
);

export default function RunMetadataClient() {
  return <RunMetadataPage />;
}
