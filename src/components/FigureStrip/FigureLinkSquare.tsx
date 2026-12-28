import { Tooltip } from "@mantine/core";
import Link from "next/link";
import type { FigureSquare } from "./FigureStrip";

/**
 * A Status Square that links to the report. It shows a tooltip on hover and focus.
 * Mantine places the tooltip: it flips and shifts to stay inside the viewport, in LTR and RTL.
 */
export function FigureLinkSquare({
  className,
  href,
  onActive,
  square,
}: {
  className: string;
  href: string;
  onActive?: (square: FigureSquare | null) => void;
  square: FigureSquare;
}) {
  return (
    <Tooltip
      classNames={{ tooltip: "figure-strip-tooltip" }}
      events={{ hover: true, focus: true, touch: true }}
      label={square.label}
      multiline
      openDelay={120}
      position="top-start"
      radius={0}
      withinPortal
    >
      <Link
        aria-label={square.label}
        className={className}
        href={href}
        onBlur={() => onActive?.(null)}
        onFocus={() => onActive?.(square)}
        onMouseEnter={() => onActive?.(square)}
        onMouseLeave={() => onActive?.(null)}
      />
    </Tooltip>
  );
}
