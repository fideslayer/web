"use client";

import { lazy, Suspense } from "react";

// The run report page loads only when this route renders.
const RunReportPage = lazy(async () => {
  const module = await import("./ReportClient");
  return { default: module.default };
});

export default function RunReportRoute() {
  return (
    <Suspense fallback={null}>
      <RunReportPage />
    </Suspense>
  );
}
