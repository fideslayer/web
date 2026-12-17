import { BigFigure, type BigFigureTone } from "../BigFigure/BigFigure";
import "./figure-strip.css";

export type SquareResult = "pass" | "fail" | "skipped";

// Swiss "Figure Strip" (Figma 530:1709):
// a Big Figure with one Status Square per flow or step.
export function FigureStrip({
  caption,
  results,
  size = "large",
  tone = "neutral",
  value,
}: {
  caption: string;
  results: readonly SquareResult[];
  size?: "large" | "small";
  tone?: BigFigureTone;
  value: string;
}) {
  return (
    <div className="figure-strip">
      {/* Figma figure is 40px for both strips; size only sets the squares. */}
      <BigFigure caption={caption} size="small" tone={tone} value={value} />
      <div
        aria-hidden="true"
        className={`figure-strip-squares figure-strip-${size}`}
      >
        {results.map((result, index) => (
          <span
            className={`figure-strip-square figure-strip-${result}`}
            key={index}
          />
        ))}
      </div>
    </div>
  );
}
