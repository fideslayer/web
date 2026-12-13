import "./fact-row.css";

// "Auth — Fact row" (Figma 366:1172): one label and value, with an optional note.
export function FactRow({
  label,
  note,
  value,
}: {
  label: string;
  note?: string;
  value: string;
}) {
  return (
    <div className="fact-row">
      <span className="fact-row-label">{label}</span>
      <span className="fact-row-value">{value}</span>
      {note ? <span className="fact-row-note">{note}</span> : null}
    </div>
  );
}
