"use client";

import dynamic from "next/dynamic";

const SettingsRoute = dynamic(
  async () => import("../../../src/next/SettingsRoute"),
  {
    ssr: false,
  },
);

export default function SettingsClient() {
  return <SettingsRoute />;
}
