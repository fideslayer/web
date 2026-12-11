import type { RunProgressItem } from "../../apiTypes";
import "./phase-strip.css";

// "Phase strip" (Figma 83:255): one labelled bar per Run phase; done is ink, active is running.
export function PhaseStrip({
  label,
  phases,
}: {
  label: string;
  // phase is a key only: the page adds a "complete" phase the registry does not have.
  phases: { label: string; phase: string; state: RunProgressItem["state"] }[];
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
