import "./step-row.css";

export type StepRowResult = "pass" | "fail" | "pending";

// Swiss "Step Row" molecule (Figma 31:1149): number, step name, duration, result icon.
export function StepRow({
  duration,
  name,
  number,
  result,
  resultLabel,
}: {
  duration: string;
  name: string;
  number: string;
  result: StepRowResult;
  resultLabel: string;
}) {
  return (
    <div className={`step-row step-row-${result}`}>
      <span className="step-row-label step-row-number">{number}</span>
      <span className="step-row-name">{name}</span>
      <span className="step-row-label step-row-duration">{duration}</span>
      <span aria-label={resultLabel} className="step-row-icon" role="img" />
    </div>
  );
}
