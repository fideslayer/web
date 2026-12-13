import { AccessCell, type AccessCellState } from "../AccessCell/AccessCell";
import "./access-table.css";

export type AccessTableCell = {
  key: string;
  label: string;
  state: AccessCellState;
};

// "Access table — Row" (Figma 374:416): one System, one cell per action and environment.
export function AccessTableRow({
  cells,
  note,
  onChange,
  system,
}: {
  cells: AccessTableCell[];
  note?: string;
  onChange: (key: string, checked: boolean) => void;
  system: string;
}) {
  return (
    <div className="access-table-row" role="row">
      <span className="access-table-system" role="rowheader">
        <span className="access-table-name">{system}</span>
        {note ? <span className="access-table-note">{note}</span> : null}
      </span>
      {cells.map((cell) => (
        <AccessCell
          key={cell.key}
          label={cell.label}
          onChange={(checked) => onChange(cell.key, checked)}
          state={cell.state}
        />
      ))}
    </div>
  );
}
