"use client";

import dynamic from "next/dynamic";

const UserSettingsRoute = dynamic(
  async () => import("../../src/next/account-routes/UserSettingsRoute"),
  {
    ssr: false,
  },
);

export default function UserSettingsClient() {
  return <UserSettingsRoute />;
}
