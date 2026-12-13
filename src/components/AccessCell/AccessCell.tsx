import { Checkbox } from "@mantine/core";
import "./access-cell.css";

export type AccessCellState = "on" | "off" | "unavailable";

// "Access cell" (Figma 374:402): one grant. Unavailable means the person cannot do it, so the agent cannot either.
export function AccessCell({
  label,
  onChange,
  state,
}: {
  label: string;
  onChange: (checked: boolean) => void;
  state: AccessCellState;
}) {
  return (
    <span className="access-cell" role="cell">
      {state === "unavailable" ? (
        <span
          aria-label={label}
          className="access-cell-unavailable"
          role="img"
        />
      ) : (
        <Checkbox
          aria-label={label}
          checked={state === "on"}
          className="access-cell-box"
          onChange={(event) => onChange(event.currentTarget.checked)}
        />
      )}
    </span>
  );
}
