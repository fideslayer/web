"use client";

import dynamic from "next/dynamic";

const SystemSettingsRoute = dynamic(
  async () => import("../../../../src/next/system-routes/SystemSettingsRoute"),
  {
    ssr: false,
  },
);

export default function SystemSettingsClient() {
  return <SystemSettingsRoute />;
}
