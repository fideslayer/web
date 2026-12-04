"use client";

import dynamic from "next/dynamic";

const AuthCallbackRoute = dynamic(
  async () => import("../../../src/next/AuthCallbackRoute"),
  {
    ssr: false,
  },
);

export default function AuthCallbackClient() {
  return <AuthCallbackRoute />;
}
