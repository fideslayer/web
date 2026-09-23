import type { ReactNode } from "react";
import "./four-action-grid.css";

type FourAction<ActionId extends string = string> = Readonly<{
  id: ActionId;
  label: string;
  icon?: ReactNode;
}>;

export type FourActions<ActionId extends string = string> = readonly [
  FourAction<ActionId>,
  FourAction<ActionId>,
  FourAction<ActionId>,
  FourAction<ActionId>,
];

type FourActionGridProps<ActionId extends string = string> = Readonly<{
  actions: FourActions<ActionId>;
  onAction?: (action: ActionId) => void;
}>;

/** A titleless, equally divided action surface for exactly four actions. */
export function FourActionGrid<ActionId extends string>({
  actions,
  onAction,
}: FourActionGridProps<ActionId>) {
  return (
    <div className="four-action-grid">
      {actions.map(({ id, icon, label }) => (
        <button
          className="four-action-grid-action"
          key={id}
          type="button"
          onClick={() => onAction?.(id)}
        >
          {icon ? <span aria-hidden="true">{icon}</span> : null}
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
