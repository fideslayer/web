"use client";

import dynamic from "next/dynamic";

const NotFoundRoute = dynamic(
  async () => import("../src/next/entry-routes/NotFoundRoute"),
  {
    ssr: false,
  },
);

export default function NotFoundClient() {
  return <NotFoundRoute />;
}
