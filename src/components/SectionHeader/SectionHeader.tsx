import { Rule } from "../Rule";
import "./section-header.css";

export function SectionHeader({
  label,
  number,
}: {
  label: string;
  number?: string;
}) {
  return (
    <div className="section-header">
      {number ? <span className="section-header-label">{number}</span> : null}
      <Rule />
      <span className="section-header-label">{label}</span>
    </div>
  );
}
