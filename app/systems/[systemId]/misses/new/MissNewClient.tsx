"use client";

import dynamic from "next/dynamic";

const Route = dynamic(
  async () =>
    import("../../../../../src/app/systems/[systemId]/misses/MissNewPage").then(
      (module) => module.MissNewPage,
    ),
  {
    ssr: false,
  },
);

export default function MissNewClient() {
  return <Route />;
}
