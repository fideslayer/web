import type { ReactNode } from "react";
import "./big-figure.css";

export type BigFigureTone = "go" | "nogo" | "neutral" | "amber";

// Swiss "Big Figure" molecule (Figma 31:1102): tone rule, big number, caption.
export function BigFigure({
  caption,
  size = "large",
  tone = "neutral",
  value,
}: {
  caption: string;
  size?: "large" | "small";
  tone?: BigFigureTone;
  value: ReactNode;
}) {
  return (
    <p className={`big-figure big-figure-${tone} big-figure-${size}`}>
      <span aria-hidden="true" className="big-figure-rule" />
      <span className="big-figure-value">{value}</span>
      <span className="big-figure-caption">{caption}</span>
    </p>
  );
}
