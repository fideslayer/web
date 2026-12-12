export {
  HelpLabel,
  HelpTooltip as SetupHelp,
} from "../HelpTooltip/HelpTooltip";
import "./setup-help.css";
import "./setup-help-narrow.css";
import { useId } from "react";
import { CircleHelp } from "lucide-react";

interface SetupHelpProps {
  label: string;
  children: string;
}

export function SetupHelp({ children, label }: SetupHelpProps) {
  const tooltipId = useId();
  return (
    <span className="setup-help">
      <button
        aria-describedby={tooltipId}
        aria-label={label}
        className="setup-help-trigger"
        type="button"
      >
        <CircleHelp aria-hidden="true" size={13} strokeWidth={2.4} />
      </button>
      <span className="setup-help-popover" id={tooltipId} role="tooltip">
        {children}
      </span>
    </span>
  );
}

export function HelpLabel({
  children,
  help,
  label,
}: {
  children: string;
  help: string;
  label?: string;
}) {
  return (
    <span className="setup-help-label">
      <span>{children}</span>
      <SetupHelp label={label ?? children}>{help}</SetupHelp>
    </span>
  );
}
