"use client";

import dynamic from "next/dynamic";

const UserSettingsRoute = dynamic(
  async () => import("../../src/next/UserSettingsRoute"),
  {
    ssr: false,
  },
);

export default function UserSettingsClient() {
  return <UserSettingsRoute />;
}
