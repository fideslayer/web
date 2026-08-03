import { useId } from "react";
import "./help-tooltip.css";

interface HelpTooltipProps {
  label: string;
  children: string;
}

export function HelpTooltip({ children, label }: HelpTooltipProps) {
  const tooltipId = useId();
  return (
    <span className="setup-help">
      <button aria-describedby={tooltipId} aria-label={`Help: ${label}`} className="setup-help-trigger" type="button">!</button>
      <span className="setup-help-popover" id={tooltipId} role="tooltip">{children}</span>
    </span>
  );
}

export function HelpLabel({ children, help, label }: { children: string; help: string; label?: string }) {
  return (
    <span className="setup-help-label">
      <span>{children}</span>
      <HelpTooltip label={label ?? children}>{help}</HelpTooltip>
    </span>
  );
}
