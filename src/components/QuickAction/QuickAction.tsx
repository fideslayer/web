import type { ReactNode } from "react";
import "./quick-action.css";

// Swiss "Quick action" molecule (Figma 35:3118): a large card button.
export function QuickAction({
  icon,
  onClick,
  subtitle,
  title,
}: {
  icon?: ReactNode;
  onClick: () => void;
  subtitle: string;
  title: string;
}) {
  return (
    <button className="quick-action" onClick={onClick} type="button">
      {icon ?? (
        <span
          aria-hidden="true"
          className="quick-action-icon quick-action-icon-copy"
        />
      )}
      <span className="quick-action-title">{title}</span>
      <span className="quick-action-subtitle">{subtitle}</span>
    </button>
  );
}
