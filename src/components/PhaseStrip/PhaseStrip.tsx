import type { RunProgressItem } from "../../apiTypes";
import "./phase-strip.css";

// "Phase strip" (Figma 83:255): one labelled bar per Run phase; done is ink, active is running.
export function PhaseStrip({
  label,
  phases,
}: {
  label: string;
  phases: Pick<RunProgressItem, "label" | "phase" | "state">[];
}) {
  return (
    <ol aria-label={label} className="phase-strip">
      {phases.map((item) => (
        <li
          aria-current={item.state === "active" ? "step" : undefined}
          className={`phase-strip-step phase-strip-${item.state}`}
          key={item.phase}
        >
          {item.label}
        </li>
      ))}
    </ol>
  );
}
