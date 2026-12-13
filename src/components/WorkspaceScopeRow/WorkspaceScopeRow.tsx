import { MultiSelect } from "../MultiSelect/MultiSelect";
import "./workspace-scope-row.css";

// "Workspace scope row" (Figma 381:1803): the workspace name labels its Systems picker; Remove drops the workspace.
export function WorkspaceScopeRow({
  onChange,
  onRemove,
  removeLabel,
  systems,
  value,
  workspace,
}: {
  onChange: (value: string[]) => void;
  onRemove: () => void;
  removeLabel: string;
  systems: string[];
  value: string[];
  workspace: string;
}) {
  return (
    <div className="workspace-scope-row">
      <div className="workspace-scope-row-picker">
        <MultiSelect
          data={systems}
          label={workspace}
          onChange={onChange}
          value={value}
        />
      </div>
      <button
        className="workspace-scope-row-remove"
        onClick={onRemove}
        type="button"
      >
        {removeLabel}
      </button>
    </div>
  );
}
