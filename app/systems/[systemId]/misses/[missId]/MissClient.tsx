"use client";

import dynamic from "next/dynamic";

const Route = dynamic(
  async () =>
    import("../../../../../src/app/systems/[systemId]/misses/MissPage").then(
      (module) => module.MissPage,
    ),
  {
    ssr: false,
  },
);

export default function MissClient() {
  return <Route />;
}
