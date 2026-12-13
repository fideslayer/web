import { Pill } from "@mantine/core";
import "./chip.css";

// "Chip" (Figma 374:319): one picked value; the x removes it.
export function Chip({
  label,
  onRemove,
  removeLabel,
}: {
  label: string;
  onRemove: () => void;
  removeLabel: string;
}) {
  return (
    <Pill
      className="chip"
      onRemove={onRemove}
      // Pill hides its x from keyboards by default; a lone Chip has no other way to remove.
      removeButtonProps={{
        "aria-hidden": false,
        "aria-label": removeLabel,
        tabIndex: 0,
      }}
      withRemoveButton
    >
      {label}
    </Pill>
  );
}
