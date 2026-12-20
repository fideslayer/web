import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import type { FigureSquare } from "./FigureStrip";

/** Space kept between the tooltip and the viewport edge. */
const EDGE_GUTTER_PX = 8;

/** Returns how far the tooltip must move so that it stays inside the viewport. */
export function tooltipShift(
  rect: Pick<DOMRect, "left" | "right">,
  viewportWidth: number,
) {
  let shift = 0;
  if (rect.right > viewportWidth - EDGE_GUTTER_PX)
    shift = viewportWidth - EDGE_GUTTER_PX - rect.right;
  if (rect.left + shift < EDGE_GUTTER_PX) shift = EDGE_GUTTER_PX - rect.left;
  return shift;
}

/**
 * A Status Square that links to the report. It shows a tooltip on hover and focus.
 * The tooltip moves sideways so that it never leaves the viewport, in LTR and RTL.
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
  const tooltip = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(false);
  useLayoutEffect(() => {
    const element = tooltip.current;
    if (!element) return;
    element.style.translate = "";
    if (!shown) return;
    const rect = element.getBoundingClientRect();
    if (rect.width === 0) return;
    const shift = tooltipShift(rect, document.documentElement.clientWidth);
    if (shift !== 0) element.style.translate = `${shift}px 0`;
  }, [shown]);
  return (
    <Link
      aria-label={square.label}
      className={className}
      href={href}
      onBlur={() => {
        setShown(false);
        onActive?.(null);
      }}
      onFocus={() => {
        setShown(true);
        onActive?.(square);
      }}
      onMouseEnter={() => {
        setShown(true);
        onActive?.(square);
      }}
      onMouseLeave={() => {
        setShown(false);
        onActive?.(null);
      }}
    >
      <span aria-hidden="true" className="figure-strip-tooltip" ref={tooltip}>
        {square.label}
      </span>
    </Link>
  );
}
