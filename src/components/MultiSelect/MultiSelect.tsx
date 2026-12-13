import { Checkbox, MultiSelect as MantineMultiSelect } from "@mantine/core";
import { useState } from "react";
import "../Chip/chip.css";
import "../OptionRow/option-row.css";
import "./multi-select.css";

// "Multi-select" (Figma 374:392): closed shows chips, open shows a checkbox list.
// Mantine's MultiSelect keeps keyboard and listbox semantics; only the look is Swiss.
export function MultiSelect({
  data,
  label,
  onChange,
  value,
}: {
  data: string[];
  label: string;
  onChange: (value: string[]) => void;
  value: string[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <MantineMultiSelect
      classNames={{
        dropdown: "multi-select-options",
        input: "multi-select-box",
        label: "multi-select-label",
        option: "multi-select-option",
        pill: "chip",
        root: "multi-select",
      }}
      comboboxProps={{ offset: 0 }}
      data={data}
      label={label}
      onChange={onChange}
      onDropdownClose={() => setOpen(false)}
      onDropdownOpen={() => setOpen(true)}
      radius={0}
      renderOption={({ checked, option }) => (
        <>
          <Checkbox.Indicator
            checked={checked}
            className="option-row-indicator"
          />
          {option.label}
        </>
      )}
      rightSection={
        <span
          aria-hidden="true"
          className={
            open
              ? "multi-select-chevron multi-select-chevron-open"
              : "multi-select-chevron"
          }
        />
      }
      rightSectionPointerEvents="none"
      value={value}
      withCheckIcon={false}
    />
  );
}
