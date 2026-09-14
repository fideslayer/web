"use client";
import dynamic from "next/dynamic";
import type { ReactNode } from "react";
const ApplicationLayout = dynamic(
  () => import("../src/next/ApplicationLayout"),
  { ssr: false },
);
export function ApplicationClient({ children }: { children: ReactNode }) {
  return <ApplicationLayout>{children}</ApplicationLayout>;
}
