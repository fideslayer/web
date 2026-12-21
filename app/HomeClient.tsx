"use client";

import dynamic from "next/dynamic";

const HomeRoute = dynamic(
  async () => import("../src/next/entry-routes/HomeRoute"),
  {
    ssr: false,
  },
);

export default function HomeClient() {
  return <HomeRoute />;
}
