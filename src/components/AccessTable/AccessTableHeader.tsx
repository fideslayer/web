import "./access-table.css";

// "Access table — Header" (Figma 374:403): System column, the action columns, then the environment columns.
export function AccessTableHeader({
  actions,
  environments,
  systemLabel,
}: {
  actions: string[];
  environments: string[];
  systemLabel: string;
}) {
  return (
    <div className="access-table-header" role="row">
      <span className="access-table-system" role="columnheader">
        {systemLabel}
      </span>
      {actions.map((action) => (
        <span className="access-table-column" key={action} role="columnheader">
          {action}
        </span>
      ))}
      {environments.map((environment) => (
        <span
          className="access-table-column access-table-environment"
          key={environment}
          role="columnheader"
        >
          {environment}
        </span>
      ))}
    </div>
  );
}
