import { Button, Group, Text } from "@mantine/core";
import { Check, Database } from "lucide-react";

export function SystemRow({
  name,
  isSelected,
  selectedLabel,
  ariaLabel,
  onSelect,
}: {
  name: string;
  isSelected: boolean;
  selectedLabel: string;
  ariaLabel: string;
  onSelect: () => void;
}) {
  return (
    <Button
      className="workspace-systems-row"
      fullWidth
      size="xs"
      justify="space-between"
      variant={isSelected ? "light" : "default"}
      aria-pressed={isSelected}
      aria-label={ariaLabel}
      onClick={onSelect}
      leftSection={<Database size={14} aria-hidden="true" focusable={false} />}
      rightSection={
        isSelected ? (
          <Group
            gap={4}
            wrap="nowrap"
            c="var(--fl-color-action-primary-default)"
          >
            <Check size={14} aria-hidden="true" focusable={false} />
            <Text size="xs" fw={600} span>
              {selectedLabel}
            </Text>
          </Group>
        ) : undefined
      }
    >
      {name}
    </Button>
  );
}
