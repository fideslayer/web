import Link from "next/link";
import { BigFigure, type BigFigureTone } from "../BigFigure/BigFigure";
import "./figure-strip.css";

const LIT_CLASS = "";
const DIM_CLASS = " figure-strip-dim";

export type SquareResult = "pass" | "fail" | "skipped";

/** One Status Square. With an href it is a link and shows a tooltip on hover and focus. */
export type FigureSquare = {
  result: SquareResult;
  /** Unique in the page. */
  id?: string;
  /** Squares of one flow share the group. A flow square and its step squares relate. */
  group?: string;
  kind?: "flow" | "step";
  /** The tooltip and the accessible name. */
  label?: string;
  href?: string;
};

export type ActiveSquare = Pick<FigureSquare, "id" | "group" | "kind">;

/** True when the square stays lit while the active square is hovered. */
function isLit(square: FigureSquare, active: ActiveSquare | null) {
  if (!active) return true;
  if (square.id !== undefined && square.id === active.id) return true;
  return (
    square.group !== undefined &&
    square.group === active.group &&
    square.kind !== active.kind
  );
}

// Swiss "Figure Strip" (Figma 530:1709):
// a Big Figure with one Status Square per flow or step.
export function FigureStrip({
  active = null,
  caption,
  onActive,
  results,
  size = "large",
  tone = "neutral",
  value,
}: {
  active?: ActiveSquare | null;
  caption: string;
  onActive?: (square: ActiveSquare | null) => void;
  results: readonly FigureSquare[];
  size?: "large" | "small";
  tone?: BigFigureTone;
  value: string;
}) {
  return (
    <div className="figure-strip">
      {/* Figma figure is 40px for both strips; size only sets the squares. */}
      <BigFigure caption={caption} size="small" tone={tone} value={value} />
      <div className={`figure-strip-squares figure-strip-${size}`}>
        {results.map((square, index) => {
          const className = `figure-strip-square figure-strip-${square.result}${
            isLit(square, active) ? LIT_CLASS : DIM_CLASS
          }`;
          if (!square.href) return <span className={className} key={index} />;
          return (
            <Link
              aria-label={square.label}
              className={className}
              href={square.href}
              key={square.id ?? index}
              onBlur={() => onActive?.(null)}
              onFocus={() => onActive?.(square)}
              onMouseEnter={() => onActive?.(square)}
              onMouseLeave={() => onActive?.(null)}
            >
              <span aria-hidden="true" className="figure-strip-tooltip">
                {square.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
