import { Rule } from "../Rule";
import "./section-header.css";

export function SectionHeader({ label }: { label: string }) {
  return (
    <div className="section-header">
      <Rule />
      <span className="section-header-label">{label}</span>
    </div>
  );
}
