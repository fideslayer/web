import {
  forwardRef,
  lazy,
  Suspense,
  type ComponentPropsWithoutRef,
} from "react";
import { CircleHelp } from "lucide-react";
import "./help-tooltip.css";

interface HelpTooltipProps {
  label: string;
  children: string;
  opened?: boolean;
}

const MantineTooltip = lazy(async () => {
  const { Tooltip } = await import("@mantine/core");
  return { default: Tooltip };
});

const HelpTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<"button"> & { label: string }
>(({ label, ...props }, ref) => (
  <button
    {...props}
    ref={ref}
    aria-label={`Help: ${label}`}
    className="setup-help-trigger"
    type="button"
  >
    <CircleHelp aria-hidden="true" size={13} strokeWidth={2.4} />
  </button>
));
HelpTrigger.displayName = "HelpTrigger";

export function HelpTooltip({ children, label, opened }: HelpTooltipProps) {
  return (
    <Suspense fallback={<HelpTrigger label={label} />}>
      <MantineTooltip
        classNames={{ tooltip: "setup-help-tooltip" }}
        label={children}
        multiline
        openDelay={120}
        opened={opened}
        position="bottom"
        withArrow
        withinPortal
        w={280}
      >
        <HelpTrigger label={label} />
      </MantineTooltip>
    </Suspense>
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
      <HelpTooltip label={label ?? children}>{help}</HelpTooltip>
    </span>
  );
}
