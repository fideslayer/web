"use client";

import dynamic from "next/dynamic";

const RunsRoute = dynamic(
  async () =>
    import("../../../src/app/runs/page").then((module) => module.RunsPage),
  {
    ssr: false,
  },
);

export default function WorkspaceRunsPage() {
  return <RunsRoute />;
}
