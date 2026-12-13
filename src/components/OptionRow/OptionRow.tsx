import { Checkbox } from "@mantine/core";
import "./option-row.css";

// "Option row" (Figma 374:332): a square ink checkbox and its label.
export function OptionRow({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <Checkbox
      checked={checked}
      className="option-row"
      label={label}
      onChange={(event) => onChange(event.currentTarget.checked)}
    />
  );
}
