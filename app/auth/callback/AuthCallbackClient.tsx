"use client";

import dynamic from "next/dynamic";

const AuthCallbackRoute = dynamic(
  async () => import("../../../src/next/account-routes/AuthCallbackRoute"),
  {
    ssr: false,
  },
);

export default function AuthCallbackClient() {
  return <AuthCallbackRoute />;
}
