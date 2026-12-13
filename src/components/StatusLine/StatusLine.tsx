import type { ReactNode } from "react";
import "./status-line.css";

export type StatusLineTone =
  "success" | "error" | "warning" | "pending" | "info";

// shortcut: only the error tone has colour styles; the other tones get the base layout until a page needs them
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
