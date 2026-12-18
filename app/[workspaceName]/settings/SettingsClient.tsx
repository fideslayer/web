"use client";

import dynamic from "next/dynamic";

const SettingsRoute = dynamic(
  async () => import("../../../src/next/account-routes/SettingsRoute"),
  {
    ssr: false,
  },
);

export default function SettingsClient() {
  return <SettingsRoute />;
}
