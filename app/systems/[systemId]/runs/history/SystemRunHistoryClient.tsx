"use client";

import dynamic from "next/dynamic";

const SystemRunHistoryRoute = dynamic(
  async () =>
    import("../../../../../src/next/run-routes/SystemRunHistoryRoute"),
  {
    ssr: false,
  },
);

export default function SystemRunHistoryClient() {
  return <SystemRunHistoryRoute />;
}
