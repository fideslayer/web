import { FourActionGrid, type FourAction } from "spatial-plugin-grid";
import "./four-actions.css";

/** Agent-authored labels in the library's titleless four-quadrant surface. */
export function FourActionsBlock({
  labels: [first, second, third, fourth],
  disabled = false,
  onAction,
}: {
  labels: readonly [string, string, string, string];
  disabled?: boolean;
  onAction: (label: string) => void;
}) {
  const action = (label: string): FourAction => ({
    id: label,
    label,
    disabled,
  });
  return (
    <FourActionGrid
      className="dashboard-four-actions"
      actions={[action(first), action(second), action(third), action(fourth)]}
      onAction={onAction}
    />
  );
}
