"use client";

import dynamic from "next/dynamic";

const ReleaseReviewRoute = dynamic(
  async () => import("../../src/next/ReleaseReviewRoute"),
  {
    ssr: false,
  },
);

export default function ReleaseReviewClient() {
  return <ReleaseReviewRoute />;
}
