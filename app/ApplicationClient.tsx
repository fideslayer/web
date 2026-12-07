"use client";
import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { AppFrameShell } from "../src/next/AppFrameShell";
// ssr:false would leave the first HTML empty. The loading frame renders on the server instead.
const ApplicationLayout = dynamic(
  () => import("../src/next/ApplicationLayout"),
  { ssr: false, loading: AppFrameShell },
);
export function ApplicationClient({ children }: { children: ReactNode }) {
  return <ApplicationLayout>{children}</ApplicationLayout>;
}
