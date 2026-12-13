"use client";

import { lazy, Suspense } from "react";

// The not-applicable page loads only when this route renders.
const NotApplicableClient = lazy(async () => {
  const module = await import("./NotApplicableClient");
  return { default: module.default };
});

export default function NotApplicablePageRoute() {
  return (
    <Suspense fallback={null}>
      <NotApplicableClient />
    </Suspense>
  );
}
