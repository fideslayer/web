import type { ReactNode } from "react";
import "./status-line.css";

export type StatusLineTone =
  "success" | "error" | "warning" | "pending" | "info";

// shortcut: the info tone stays ink; info has no verdict colour yet, so add one only when a page needs it
export function StatusLine({
  children,
  tone,
}: {
  children: ReactNode;
  tone: StatusLineTone;
}) {
  return (
    <p
      className={`status-line status-line-${tone}`}
      role={tone === "error" ? "alert" : "status"}
    >
      {/* Mask from public/, not inline svg: inline path data lands in the JS bundle. */}
      <span aria-hidden="true" className="status-line-icon" />
      <span className="status-line-label">{children}</span>
    </p>
  );
}
