// "01 ——— Who and where": a numbered section label with a rule after it.
export function McpAuthorizationSectionRule({
  id,
  label,
  number,
}: {
  id?: string;
  label: string;
  number: string;
}) {
  return (
    <h2 className="mcp-authorization-section-label" id={id}>
      <span className="mcp-authorization-section-number">{number}</span>
      <span aria-hidden="true" className="mcp-authorization-section-rule" />
      <span>{label}</span>
    </h2>
  );
}
