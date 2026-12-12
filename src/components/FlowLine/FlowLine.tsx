import "./flow-line.css";

export type FlowLineState = "passed" | "failed" | "pending";

// Swiss "Flow Line" molecule (Figma 31:1124): state icon, Flow name, step count.
export function FlowLine({
  count,
  name,
  state,
  stateLabel,
}: {
  count: string;
  name: string;
  state: FlowLineState;
  stateLabel: string;
}) {
  return (
    <div className={`flow-line flow-line-${state}`}>
      <span aria-label={stateLabel} className="flow-line-icon" role="img" />
      <span className="flow-line-name">{name}</span>
      <span className="flow-line-count">{count}</span>
    </div>
  );
}
