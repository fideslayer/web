import type { ReactNode } from "react";
import "./meta-row.css";

// "Meta row" (Figma 83:174): one key on the left, its value on the right column.
export function MetaRow({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  return (
    <div className="meta-row">
      <span className="meta-row-label">{label}</span>
      <span className="meta-row-value">{children}</span>
    </div>
  );
}
