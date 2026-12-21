"use client";

import dynamic from "next/dynamic";

const OnboardingRoute = dynamic(
  async () => import("../../src/next/entry-routes/OnboardingRoute"),
  {
    ssr: false,
  },
);

export default function OnboardingClient() {
  return <OnboardingRoute />;
}
